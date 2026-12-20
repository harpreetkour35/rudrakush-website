import numpy as np, cv2, cairocffi as cairo, math, sys

W, H = 1800, 330
rng = np.random.default_rng(7)
xs = np.arange(W, dtype=np.float32)

def noise1d(n, sigma, amp):
    r = rng.standard_normal(n + 400).astype(np.float32)
    r = cv2.GaussianBlur(r.reshape(1, -1), (0, 0), sigma).ravel()[200:200 + n]
    return r / (r.std() + 1e-6) * amp

# Tear line: low on the left, rising to leave the top edge near the right
t = xs / W
base = 210 * (1 - t) ** 1.25 - 30 * t - 70 * np.clip((t - .78) / .22, 0, 1) ** 2
edge = base + noise1d(W, 90, 16) + noise1d(W, 18, 5) + noise1d(W, 4, 2.2) + noise1d(W, 1.2, .9)
band = 9 + np.abs(noise1d(W, 40, 7)) + noise1d(W, 6, 2).clip(-2, 4)  # width of exposed white core
surf = edge - band + noise1d(W, 2, 1.2)

yy = np.arange(H, dtype=np.float32)[:, None]
# Anisotropic noise -> fibres running across the tear
fib = rng.standard_normal((H, W)).astype(np.float32)
fib = cv2.GaussianBlur(fib, (0, 0), sigmaX=.7, sigmaY=4.5); fib /= fib.std()
fib2 = rng.standard_normal((H, W)).astype(np.float32)
fib2 = cv2.GaussianBlur(fib2, (0, 0), sigmaX=.5, sigmaY=2); fib2 /= fib2.std()

core_a = np.clip((edge[None, :] - yy + 1.3 * fib + .5 * fib2) / 1.1, 0, 1)
surf_a = np.clip((surf[None, :] - yy + .8 * fib2) / 1.0, 0, 1)
fade = np.clip((yy - (edge[None, :] - 4)) / 6, 0, 1)  # fibres thin out past the edge
core_a = core_a * (1 - .25 * fade)

# Paper texture
grain = rng.standard_normal((H, W)).astype(np.float32)
grain = cv2.GaussianBlur(grain, (0, 0), .6) * 5
mott = cv2.GaussianBlur(rng.standard_normal((H, W)).astype(np.float32), (0, 0), 18); mott /= mott.std()
mott2 = cv2.GaussianBlur(rng.standard_normal((H, W)).astype(np.float32), (0, 0), 5); mott2 /= mott2.std()

# Surface: warm off-white, a touch darker toward the tear and the left
light = 1 - .05 * (yy / H) - .04 * (1 - xs[None, :] / W)
sc = np.array([233, 227, 214], np.float32)  # RGB
surface = sc[None, None, :] * light[..., None] + (grain + 3.2 * mott + 1.5 * mott2)[..., None]
# fine paper fibres on the surface
sfib = cv2.GaussianBlur(rng.standard_normal((H, W)).astype(np.float32), (0, 0), sigmaX=6, sigmaY=.5)
surface += (sfib / sfib.std() * 2.2)[..., None]
# soft diagonal crease
d = (xs[None, :] * .26 - yy * 1 - 250)
crease = np.exp(-(d / 2.2) ** 2) * 10 - np.exp(-((d + 4) / 4) ** 2) * 7
surface += (crease * .8)[..., None]
# printed layer shading right at its torn edge
edge_dark = np.exp(-np.clip(surf[None, :] - yy, 0, None) / 2.5) * 16
surface -= edge_dark[..., None]

# Core: brighter, cooler white, raw fibres
cc = np.array([249, 247, 242], np.float32)
core = cc[None, None, :] + (grain * .8 + 4 * fib2 * .5)[..., None]
# shadow the top surface casts onto the core
cast = np.exp(-np.clip(yy - surf[None, :], 0, None) / 3) * (yy > surf[None, :]) * 18
core -= cast[..., None]

rgb = core * (1 - surf_a[..., None]) + surface * surf_a[..., None]
alpha = np.maximum(core_a, surf_a)

# Hairs sticking out of the tear (cairo, antialiased)
surf_c = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
c = cairo.Context(surf_c)
for _ in range(300):
    x = rng.uniform(0, W); y0 = float(np.interp(x, xs, edge)) - rng.uniform(0, 3)
    if y0 < -5: continue
    L = rng.uniform(2, 11) * (1 + 1.2 * (rng.random() < .12))
    ang = math.pi / 2 + rng.normal(0, .55)
    c.set_source_rgba(.98, .97, .95, rng.uniform(.25, .6)); c.set_line_width(rng.uniform(.45, 1.1))
    c.move_to(x, y0)
    c.curve_to(x + math.cos(ang) * L * .4 + rng.normal(0, 1), y0 + math.sin(ang) * L * .4,
               x + math.cos(ang) * L * .8 + rng.normal(0, 1.5), y0 + math.sin(ang) * L * .8,
               x + math.cos(ang) * L, y0 + math.sin(ang) * L)
    c.stroke()
buf = np.frombuffer(surf_c.get_data(), np.uint8).reshape(H, W, 4).astype(np.float32) / 255
ha = buf[..., 3]
hrgb = buf[..., [2, 1, 0]] / np.maximum(ha[..., None], 1e-6) * 255
rgb = rgb * (1 - ha[..., None]) + hrgb * ha[..., None] * 1.0 + rgb * 0  # hairs over paper
alpha = np.maximum(alpha, ha)

# Drop shadow under the whole piece
smooth = np.maximum(np.clip((edge[None, :] - yy) / 1.5, 0, 1), surf_a)
sh = cv2.GaussianBlur(smooth, (0, 0), 7)
M = np.float32([[1, 0, 2], [0, 1, 6]])
sh = cv2.warpAffine(sh, M, (W, H)) * .6
sh2 = cv2.warpAffine(cv2.GaussianBlur(smooth, (0, 0), 1.5), np.float32([[1, 0, .5], [0, 1, 2]]), (W, H)) * .35
sha = np.clip(np.maximum(sh, sh2), 0, 1)
out_a = alpha + sha * (1 - alpha)
out_rgb = (rgb * alpha[..., None]) / np.maximum(out_a[..., None], 1e-6)  # shadow is black

out = np.dstack([np.clip(out_rgb, 0, 255)[..., ::-1], np.clip(out_a * 255, 0, 255)]).astype(np.uint8)
cv2.imwrite(sys.argv[1], out, [cv2.IMWRITE_PNG_COMPRESSION, 9])
# preview on the site's dark background
bg = np.full((H, W, 3), (16, 19, 20), np.float32)
prev = bg * (1 - out_a[..., None]) + out_rgb[..., ::-1] * alpha[..., None]
cv2.imwrite(sys.argv[2], np.clip(prev, 0, 255).astype(np.uint8))
