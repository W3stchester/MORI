from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

W, H = 2048, 1024
root = Path(__file__).resolve().parents[1] / "src" / "assets"
rng = np.random.default_rng(21)

def noise(width, height):
    raw = rng.random((height, width))
    return np.asarray(Image.fromarray((raw * 255).astype("uint8")).resize((W, H), Image.Resampling.BICUBIC), dtype=np.float32) / 255

def polygon(points, draw, fill=255):
    draw.polygon([((lon + 180) / 360 * W, (90 - lat) / 180 * H) for lon, lat in points], fill=fill)

land = Image.new("L", (W, H))
draw = ImageDraw.Draw(land)
continents = [
    [(-168,67),(-162,59),(-149,59),(-139,54),(-132,54),(-125,49),(-124,40),(-117,32),(-112,28),(-109,24),(-105,22),(-98,19),(-93,18),(-88,21),(-86,17),(-83,10),(-79,8),(-77,9),(-81,18),(-81,23),(-81,29),(-75,35),(-70,42),(-63,47),(-60,53),(-65,55),(-59,58),(-64,64),(-78,72),(-96,74),(-111,72),(-122,70),(-139,69),(-151,71),(-166,72)],
    [(-81,10),(-72,12),(-64,9),(-59,6),(-51,5),(-42,-1),(-35,-6),(-39,-14),(-42,-23),(-48,-28),(-53,-34),(-58,-39),(-64,-52),(-69,-55),(-74,-51),(-73,-42),(-73,-29),(-71,-20),(-76,-10),(-81,0)],
    [(-53,60),(-45,60),(-40,65),(-27,70),(-20,79),(-25,83),(-42,84),(-58,80),(-70,77),(-60,68)],
    [(-17,15),(-17,28),(-10,35),(-4,36),(10,36),(21,32),(31,31),(34,24),(42,11),(51,11),(46,2),(42,-10),(40,-20),(33,-27),(25,-34),(18,-34),(15,-29),(12,-19),(9,-5),(6,4),(-4,5),(-12,9)],
    [(-10,36),(-9,43),(-4,48),(3,50),(9,54),(8,58),(13,58),(16,67),(25,71),(40,69),(48,72),(68,74),(85,76),(101,77),(119,73),(135,73),(153,70),(169,67),(180,65),(180,54),(164,59),(158,52),(145,44),(140,38),(126,34),(122,23),(116,22),(108,7),(101,3),(99,13),(93,20),(89,23),(83,20),(79,8),(73,10),(68,21),(57,25),(56,17),(49,13),(44,17),(40,27),(35,32),(29,35),(28,42),(20,40),(16,43),(11,44),(9,39),(1,43),(-5,36)],
    [(113,-23),(116,-33),(125,-35),(133,-33),(138,-36),(146,-39),(153,-29),(153,-20),(146,-17),(142,-11),(136,-13),(130,-11),(122,-19)],
    [(47,-13),(50,-17),(49,-25),(44,-26),(43,-20)],
    [(166,-35),(175,-37),(178,-42),(170,-47),(166,-44),(172,-40)],
    [(-8,50),(-5,57),(-2,59),(0,54),(1,51)],
    [(130,31),(135,35),(141,41),(143,45),(141,46),(135,41),(133,35)],
    [(94,5),(102,1),(107,-6),(114,-9),(120,-8),(128,-3),(141,-2),(150,-6),(146,-10),(136,-8),(127,-8),(120,-11),(112,-7),(104,-6)],
    [(-180,-67),(-154,-70),(-120,-72),(-78,-68),(-64,-62),(-46,-72),(0,-71),(48,-67),(93,-67),(145,-70),(180,-67),(180,-90),(-180,-90)],
    [(-180,65),(-170,68),(-169,61),(-180,58)],
]
for points in continents:
    polygon(points, draw)
for lon, lat, size in [(-91,73,5),(-105,77,6),(-120,74,4),(-85,80,4),(-62,48,2),(-23,65,3),(25,78,4),(97,81,4),(142,49,2),(-75,20,3),(-66,19,2),(120,12,2)]:
    polygon([(lon-size,lat),(lon-size/2,lat+size/2),(lon+size/2,lat+size),(lon+size,lat),(lon,lat-size/2)], draw)
land_fraction = np.asarray(land.filter(ImageFilter.GaussianBlur(1.1)), dtype=np.float32) / 255
shelf = np.asarray(land.filter(ImageFilter.GaussianBlur(8)), dtype=np.float32) / 255 - land_fraction*.4
shelf = np.clip(shelf, 0, 1)
lat = np.linspace(90, -90, H, dtype=np.float32)[:, None]
lon = np.linspace(-180, 180, W, dtype=np.float32)[None, :]
n = noise(20, 10)*.49 + noise(96, 48)*.28 + noise(320, 160)*.16 + noise(800, 400)*.07
dry = np.clip(.35 + .72*np.exp(-((np.abs(lat)-27)/13)**2) + (n-.5)*1.3, 0, 1)
dry *= np.clip(.52 + .55*np.exp(-((lon-25)/70)**2) + .42*np.exp(-((lon-132)/26)**2), 0, 1)
green = np.array([39, 63, 46], dtype=np.float32)
desert = np.array([160, 132, 87], dtype=np.float32)
terrain = green + dry[..., None]*(desert-green) + (n[...,None]-.5)*67
mountains = np.clip((n-.57)*3, 0, .65) * (.35+.65*np.exp(-((lon+115)/17)**2)+.45*np.exp(-((lon-89)/14)**2))
terrain = terrain*(1-mountains[...,None]) + np.array([140,132,115])*mountains[...,None]
snow = np.clip((np.abs(lat)-62+(n-.5)*14)/19,0,1)
terrain = terrain*(1-snow[...,None])+np.array([203,215,220])*snow[...,None]
ocean = np.zeros((H,W,3), dtype=np.float32) + np.array([7,28,54])
ocean += n[...,None]*np.array([10,22,32]) + shelf[...,None]*np.array([10,40,44])
surface = ocean*(1-land_fraction[...,None])+terrain*land_fraction[...,None]
Image.fromarray(np.clip(surface,0,255).astype("uint8"),"RGB").save(root / "earth-surface.jpg",quality=94,subsampling=0)

cloud = noise(32,16)*.48 + noise(100,43)*.27 + noise(250,110)*.17 + noise(600,260)*.08
xx = np.arange(W)[None,:] + (25*np.sin(np.deg2rad(lat*4)) + 16*np.sin(np.deg2rad(lat*13)))
cloud = np.take_along_axis(cloud, (xx.astype(int)+W)%W, axis=1)
bands = .045*np.cos(np.deg2rad(lat*12 + 15*np.sin(np.deg2rad(lon*2))))
alpha = np.clip((cloud + bands - .50)*3.3, 0, .87)
clouds = np.zeros((H,W,4),dtype=np.uint8)
clouds[...,:3] = [221,231,240]
clouds[...,3] = (alpha*255).astype("uint8")
Image.fromarray(clouds,"RGBA").save(root / "earth-clouds.png", optimize=True)
