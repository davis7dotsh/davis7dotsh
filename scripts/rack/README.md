# Home server model

The site loads the checked-in `static/home-server/rack.glb.gz` on the home server route. No modeling tools run during the site build.

Build geometry in millimeters. The front of the rack faces +Z, Y points up, and the origin sits at the bottom of the first rack unit. Named groups in the model map to product IDs in the route’s `inventory.ts`. Use separate groups for individually selectable copies of a product. A group can specify an eero or laptop layout in `userData.layout`.

For a quick geometry preview, run `node scripts/rack/build.mjs`. This overwrites the model without baked shadows. For the finished asset, run the following from the repository root with Blender available.

```sh
work=$(mktemp -d)
node scripts/rack/build.mjs --bake-input "$work"
(cd "$work" && blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P occlusion.py)
node scripts/rack/build.mjs "$work/out/ao.bin"
```

The middle command can also run on a Forge worker with the temporary directory as input. Use the returned `ao.bin` in the last command. Regenerate it after changing geometry or group order because the shading follows vertex order.

Check both layouts and the camera presets on `/en/home-server`. The loading poster, product stills and social preview are static images. Refresh them when their subjects change.

## Visual references

Compare the [default view](overview.jpg) and the [compute shelf with a Spark highlighted](compute.jpg) after changing the geometry, lighting or camera framing. Both screenshots use the dark theme in a 1320 × 1060 viewport.
