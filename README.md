# Osmosis

Physics for games in [Blood](https://blood-lang.org): walls that fall, stones that fly, things that come to rest. Bodies
go in; places and turns come out. It is written in Blood alone, depends on nothing and asks for no access.

It is young: what is below works and is tested, and no game has been built on it yet. The calls may still change.

## Use it

```sh
blood pkg add github:jersco/osmosis@v0.4.1 --name=osmosis --path=pkg/osmosis
```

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
| `World.flat(seed)` | the same for a game seen from the side: x to the right, z up, and nothing leaves that plane or turns out of it |
| `wall(from, to, height, material, size)` | blocks that hold one another, a meter long and half as high and thick, or of your `size` |
| `block(at, size, material, turn)`, `rock(at, size)` | one block that can move; one that never does |
| `slope(from, to, wide, thick)` | a slab that never moves, its upper face from one place to the other |
| `ball(at, radius, material, speed)` | a thrown stone; in `World.flat` a disc |
| `shove(piece, speed, spin)` | more speed for one of them: a jump, a kick, an engine. A block of a wall leaves its wall: let them go course by course from the top, and it comes down as walls do |
| `blast(at, reach, out:, toward:)` | a game's rules say that it breaks here, this hard; `toward` says on which side the rubble should lie |
| `advance(seconds)` | steps of 1/60 s; the pieces are smoothed between the last two, at any frame rate |
| `pieces()` | one flat array of everything to draw |
| `hits()` | what struck hard during the last `advance`: where, how fast, how heavy; for dust, sound and a shake |
| `settled()` | nothing moves: `advance` then does nothing |
| `fingerprint()` | one number for where everything is, to compare two machines |
| `limits` | the most steps in an `advance`, and the most dust and chips, for a slow phone |

Two things stand beside the `World`, for what a game has hundreds of. They push nothing, and only the ground, a `Solid`
and a `Heap` stop them:

| Call | What it does |
|---|---|
| `Doll.new(places, speeds)`, `doll.hit(point, speed)` | a body of a few points that falls, bends over itself and lies still (`rests`); `doll.tenses(make, strength)` has it keep the shape it was struck in while its strength lasts: `Make.tone` says which pairs of points muscles hold. It falls no slower for it |
| `doll.advance(make, seconds)` | `Make` has the sticks between the points, how thick and how heavy they are; one serves all dolls of a kind |
| `Litter.throw(Thrown { at, v, spin, half, .. })` | a helmet, a splinter, a drop: it flies, springs, rolls and comes to lie on its flat side |
| `litter.advance(seconds)`, `litter.fell` | what came down just now, to leave a mark or make a sound |
| `litter.spill(Spill { at, along, slow, fast, .. }, many, mut dice)` | many at once: splinters, sparks, clods, embers; without a way they go off all round |
| `Solid.between(from, to, thick, high)`, `doll.advance(make, seconds, solids)`, `litter.advance(seconds, solids)` | walls and houses that both stop at and lie on; the solids feel nothing |
| `Heap.lay_doll(doll, make)`, `heap.lay(at, turn, half)`, `heap.clear()` | what has come to rest is laid on a grid of heights, no higher than `most`; given to `advance` after the solids, the next one lies on it |
| `heap.lets_down(doll, make)`, `doll.wake()` | what a doll lay on is gone: it is to fall on |
| `Burst { at, reach, hard }`, `doll.blown(burst)`, `litter.blown(burst)` | something bursts, and they are thrown off from it and up |

And two for what is not worth a body at all:

| Call | What it does |
|---|---|
| `Flight.lobbed(from, to, at, seconds)`, `flight.place(clock)`, `speed(clock)`, `there(clock)` | an arrow or a stone whose way is known when it is let go: it comes down where and when it was told to |
| `spring.goes(to, stiff, seconds, calm:)` | what comes after something else: a cloak, a blade, a camera; with a `calm` under 1 it swings past |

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

- Boxes and balls only: no other shapes, no height field. The ground is one flat plane; a `slope` is a slab on it.
- No joints between blocks. A falling part of a wall comes apart into its blocks; it does not fall as one piece. Dolls
  have sticks, but do not touch blocks or each other: only an upright `Solid` stops them, and a `Heap` bears them.
- No rays, no questions about what is where, no removing of a body, no saving of a world.
- One thread.
- Over a wide gap the upper courses of a broken wall can lean into each other and stay up as a flat arch.
- In a hard crash bodies can sink into one another for a moment (up to about 14 cm at 14 m/s), and a step can add a
  little energy (up to 0.3 % of what there was). At rest they overlap by less than 3 cm.
- A tower of many blocks that stands free and is pushed hard is where a solver of this kind is weakest; ten stand.
- A boulder is a ball.

## Speed

Measured on an Apple Silicon Mac, 300 steps of 1/60 s, the middle of three runs that hardly differed:

| Scene | Native, typical / 99 of 100 / slowest | Chromium, typical / 99 of 100 / slowest |
|---|---|---|
| 200 loose blocks hit by a ball | 0.30 / 0.95 / 1.0 ms | 0.33 / 1.1 / 2.5 ms |
| a standing wall of 200 blocks hit by a ball | 0.07 / 0.26 / 0.28 ms | 0.08 / 0.28 / 0.30 ms |
| 1,000 blocks at rest | 0 ms | 0 ms |

Loose things, natively, a step each: 640 pieces of litter 0.005 ms, among 12 walls 0.03 ms; 100 dolls 0.02 ms, among 12
walls 0.1 ms; 200 pieces thrown into a litter that is full, 0.002 ms.

The browser's slowest step is the very first, while it still makes the code ready; every later one took less than 1.3 ms.
The wasm memory is 23 MB. A web build grows by about 107 KB (53 KB gzipped), or 88 KB (46 KB) with `--opt z`, the
benchmark scenes included.

bbox3d 0.2.2 on a like scene (200 blocks, a ball, 4 substeps) took 0.2 to 0.4 ms typical and 0.3 ms mean, and added
1.1 MB to a web build (0.7 MB with `--opt z`). It is faster in a crash (osmosis: 0.43 ms mean)
and does much more; osmosis is smaller.

The same scenes as `bench_*` functions (`bench/fast.blood`) are the ledger: `bench/baseline.tsv` is the saved run to
compare against, and the sums it checks are the fingerprints.

```sh
blood bench bench --compare bench/baseline.tsv
blood bench bench --save bench/baseline.tsv   # after a change you mean to keep
```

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
