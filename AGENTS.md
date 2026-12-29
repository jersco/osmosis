# Osmosis

Solid bodies that fall, tumble, stack and come to rest, in plain Blood: no graphics, no clock of its own, no other package.

- [README.md](README.md) says how to use it. Change it with the code.
- `pkg/osmosis/` is the library, `bench/` times it.

```sh
blood check osmosis
blood lint osmosis                 # none of its warnings may be left
blood test --release osmosis
blood run --release bench.main     # before and after anything meant to be faster
```

## What must stay true

- **The same steps give the same world,** to the last bit: no clock, no chance, no order that depends on a hash.
- What sleeps costs nothing.
- Ideas from other engines are welcome. Translated code needs its author's licence line beside it.
- `priv` for what one file uses, `pub` with a doc comment for what a game may.
