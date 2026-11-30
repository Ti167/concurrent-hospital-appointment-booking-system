# Concurrency Demonstrations

The main web application is a practical appointment-booking simulator. These examples demonstrate the concurrency models described in the project abstract.

## Go
`go_booking.go` demonstrates goroutines, channels and a mutex-protected booking map.

Run:
```bash
go run go_booking.go
```

## Rust
`rust_async_booking.rs` demonstrates asynchronous tasks and a shared booking registry using Tokio.

Example Cargo dependency:
```toml
[dependencies]
tokio = { version = "1", features = ["full"] }
```

## Erlang
`erlang_actor_booking.erl` demonstrates an actor-style appointment server using message passing.

Run:
```bash
erlc erlang_actor_booking.erl
erl -noshell -s erlang_actor_booking start -s init stop
```

## Atomic operations
`atomic_counter.go` demonstrates lock-free atomic increments with goroutines.

These are educational simulations, not production healthcare infrastructure.
