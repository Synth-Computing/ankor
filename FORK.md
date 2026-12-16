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
([Development](DEVELOPMENT.md#development-nodes)). On an ARM workstation build on an x86_64 node:

```sh
DOCKER_HOST=ssh://root@<node> scripts/nodes.sh --image-prefix ghcr.io/ankorcs deploy root@<node>
# on the node:
node-setup.sh --update --no-pull
```

The default prefix keeps the official names, so a loaded build replaces the release tags on that
node. Turn `auto_update` off in `agent.yml` for such a node, or it can move back to an official
release. To use other names, pass `--image-prefix` and set `official_images_only: false`.

In Playmaker, set `ANKOR_AGENT_IMAGE` and `ANKOR_CS2_IMAGE` to those names when they are not the
official ones. Playmaker then writes `official_images_only: false` in each node's `agent.yml`.

## Keeping up with Ankor

Rebase onto `ankorcs/ankor` `master`. The change touches few lines; if they conflict, redo it from
the table above. An upstream pull request would end the fork.
