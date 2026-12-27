# The window the download opens to, as dmgbuild reads it. scripts/package.sh passes the paths in.

import os

app = defines["app"]
name = os.path.basename(app)

# Never hide_extensions: it writes on the bundle and breaks its signature. Finder hides .app anyway.
files = [app]
symlinks = {"Applications": "/Applications"}
filesystem = "APFS"
format = "ULFO"
badge_icon = os.path.join(app, "Contents/Resources/AppIcon.icns")

background = defines["background"]
window_rect = ((200, 200), (640, 400))
default_view = "icon-view"
icon_size = 128
text_size = 13
icon_locations = {name: (184, 165), "Applications": (494, 165)}
