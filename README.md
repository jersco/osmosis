# Osmosis

Physics for games in [Blood](https://blood-lang.org): walls that fall, stones that fly, things that come to rest. Bodies
go in; places and turns come out. It is written in Blood alone, depends on nothing and asks for no access.

It is young: what is below works and is tested, and no game has been built on it yet. The calls may still change.

## Use it

```sh
blood pkg add github:jersco/osmosis@TAG --name=osmosis --path=pkg/osmosis
```

No release is tagged yet: until one is, give a commit with `--rev` instead of `@TAG`.

```blood
let world = osmosis.World.new(7)                                   // the ground is at height 0, z is up
let _ = world.wall(osmosis.Vec3.new(-5.0, 0.0, 0.0), osmosis.Vec3.new(5.0, 0.0, 0.0), 4.0, .Stone)
let _ = world.ball(osmosis.Vec3.new(0.0, -9.0, 1.6), 0.8, .Stone, osmosis.Vec3.new(0.0, 22.0, 3.0))
// each frame:
let _ = world.advance(frame_seconds)
for piece in world.pieces() { draw(piece) }                        // at, turn, half, kind, material, fade, number
```

| Call | What it does |
|---|---|
| `World.new(seed)` | an empty world on flat ground |
| `wall(from, to, height, material)` | blocks that hold one another |
| `block(at, size, material)`, `rock(at, size)` | one block that can move; one that never does |
| `ball(at, radius, material, speed)` | a thrown stone |
| `blast(at, reach, out:, toward:)` | a game's rules say that it breaks here, this hard; `toward` says on which side the rubble should lie |
| `advance(seconds)` | steps of 1/60 s; the pieces are smoothed between the last two, at any frame rate |
| `pieces()` | one flat array of everything to draw |
| `settled()` | nothing moves: `advance` then does nothing |
| `fingerprint()` | one number for where everything is, to compare two machines |
| `limits` | the most steps in an `advance`, and the most dust and chips, for a slow phone |

Materials are `.Stone`, `.Wood` and `.Own(Stuff { density, grip, bounce, mortar, overhang })`.

## How it behaves

- **A wall costs nothing while it stands.** Its blocks have no joints for the solver: a block stands as long as it has
  its mortar and a way down to the ground. A hit harder than the mortar knocks it out, and what has no way down then
  falls. So a standing wall does not sway. It holds nothing back harder than its mortar bears either: a boulder goes
  through a wall of two rows as it does through one.
- **What lies still is fixed again** until something hits it or what it lies on moves.
- **The same seed and calls give the same bits** on every machine: the engine uses only `+ - * /` and square root.
- **Rules decide, physics shows.** Nothing here should decide who wins.

## What it does not do

- Boxes and balls only: no other shapes, no height field, no slopes. The ground is one flat plane.
- No joints. A falling part of a wall comes apart into its blocks; it does not fall as one piece.
- No rays, no questions about what is where, no removing of a body, no saving of a world.
- One thread.
- Over a wide gap the upper courses of a broken wall can lean into each other and stay up as a flat arch.
- In a hard crash bodies can sink into one another for a moment (up to about 14 cm at 14 m/s), and a step can add a
  little energy (up to 0.3 % of what there was). At rest they overlap by less than 3 cm.
- A tower of many blocks that stands free and is pushed hard is where a solver of this kind is weakest; ten stand.
- A boulder is a ball.

## Speed

Measured on an Apple Silicon Mac that was busy with other work (load 25 to 35) and at low priority, so read the times
as an upper bound; the quiet measurement is still to do. 300 steps of 1/60 s:

| Scene | Native, typical / mean | wasm in Node 24, typical / mean |
|---|---|---|
| 200 loose blocks hit by a ball | 0.7 / 1.3 ms | 1.0 / 1.6 ms |
| a standing wall of 200 blocks hit by a ball | 0.16 / 0.19 ms | 0.21 / 0.35 ms |
| 1,000 blocks at rest | 0.001 ms | 0.001 ms |

The slowest steps in a crash took 15 to 30 ms, which is mostly the busy machine: steps with the same work varied
several times over. The wasm memory is 20 MB. A web build grows by about 107 KB (53 KB gzipped), or 88 KB (46 KB) with
`--opt z`, the benchmark scenes included.

bbox3d 0.2.2 on a like scene (200 blocks, a ball, 4 substeps) took 0.2 to 0.4 ms typical and 0.3 ms mean, and added
1.1 MB to a web build (0.7 MB with `--opt z`). It is faster in a crash and does much more; osmosis is smaller.

## Work on it

```sh
blood check
blood test --release
blood run bench.main --release
```

The tests are the promises: a stack of ten stands for a minute, a heap gains no energy and nothing sinks far into
anything, a fast stone never passes a thin wall, a step makes no memory, a world at rest takes no step, the same seed
gives the same fingerprint.

## Where it comes from

The method, small soft steps with a warm start, is the one that [Box2D and Box3D](https://box2d.org) by Erin Catto use,
and [bbox3d](https://github.com/Joseluk/bbox3d) shows how well it runs in Blood. Osmosis learned from both and measures
itself against bbox3d. It contains no code and no tables of theirs; the code is its own.

MIT licence.
