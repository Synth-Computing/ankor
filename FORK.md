# Playmaker fork: matches on Steam Workshop maps

This branch (`playmaker-workshop-matches`) is `ankorcs/ankor` (Apache-2.0) plus one change: **a
`match` can play a workshop map**. The official agent refuses a launch that has both a `match`
and a `workshop_id` (`a match plays a stock map`). Everything else is unchanged.

## What changed

| Where                                                        | Change                                                                                                                                   |
|--------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------|
| `packages/protocol/src/launch.ts`                            | The rule is gone. Protocol `0.10.2` (see its CHANGELOG). The launch still needs a `workshop_id` or a `map_name`, and the roster must fit. |
| `packages/agent/crates/protocol/src/refine.rs`               | The same rule, gone, as the agent validates the launch itself.                                                                           |
| `packages/plugin/core/PluginRuntime.cs`, `WorkshopMap.cs`    | The match hears only of the workshop map's load. The stock map the server boots on first (`de_dust2`) is not the match's map.            |
| `packages/agent/crates/agent/Cargo.toml`                     | Version `0.10.0-playmaker.1`. Playmaker reads `playmaker` in `agent.version` to know a node can play workshop matches.                    |
| Tests                                                        | `protocol/test/workshopMatch.test.ts`, `protocol/tests/refine.rs`, `container_env.rs`, `PluginRuntimeTests.cs`, `WorkshopMapTests.cs`.   |

Without the plugin change, the match would emit `map_start` and start its warmup on the boot map,
then again on the workshop map. Use **both** images from this branch.

## Checked, and not checked

Checked here (macOS arm64, Docker): `protocol-sync.sh --update` (the generated Rust needed no
change), the Rust protocol and `container_env` tests, and the TypeScript checks listed in
[Development](DEVELOPMENT.md#checks).

**Not checked: a real CS2 server.** Nothing here ran a match on a workshop map. Before using it for a
tournament, run a match on a node with these images and watch for:

- `map_start` once, with the workshop map's name (`workshop/<id>/<map>`), and the warmup on that map.
- The knife round, side choice, going live, `map_end` and the score.
- A round restore (`restore_round`) and a restore on a new server: the backup names the map, and
  the new server loads the workshop map before the backup loads.
- The demo's file name (it contains the map name) and its upload.
- The ready check: players cannot join until the workshop map has loaded.

## Build and install

The images are linux/amd64 and are copied to nodes over SSH, with no registry
([Development](DEVELOPMENT.md#development-nodes)). Nothing is pushed to a registry, so no access to
`ankorcs` is needed: the names below are local tags on the node. They use this organization's
namespace, not Ankor's, and their versions carry the `-playmaker.1` suffix, so each gets one tag and
none can be mistaken for an official release:

- `ghcr.io/synth-computing/ankor-agent:0.10.0-playmaker.1`
- `ghcr.io/synth-computing/ankor-cs2:0.10.6-playmaker.1`

On an ARM workstation build on an x86_64 node, from a clean, committed tree:

```sh
DOCKER_HOST=ssh://root@<node> scripts/nodes.sh --image-prefix ghcr.io/synth-computing deploy root@<node>
```

Publishing them to `ghcr.io/synth-computing` instead (so a node can pull them) would need a
workflow in this fork: [image-publish.yml](.github/workflows/image-publish.yml) already names images
`ghcr.io/<owner>/ankor-*`, but [release.yml](.github/workflows/release.yml) also publishes the protocol
to npm and must not run here.

Then point the node at them. Playmaker writes the `agent.yml` of a new node from `ANKOR_AGENT_IMAGE`
and `ANKOR_CS2_IMAGE` (set them to the two names above, and Playmaker adds
`official_images_only: false`). For a node that already runs, edit its `agent.yml` the same way
(`agent_image`, `cs2_image`, `official_images_only: false`) and move it to the loaded images on the
node:

```sh
node-setup.sh --update --no-pull
```

Turn `auto_update` off for such a node. The node's Update buttons in Playmaker pull from a
registry, so they fail for images that only exist on the node.

## Keeping up with Ankor

Rebase onto `ankorcs/ankor` `master`. The change touches few lines; if they conflict, redo it from
the table above. An upstream pull request would end the fork.
