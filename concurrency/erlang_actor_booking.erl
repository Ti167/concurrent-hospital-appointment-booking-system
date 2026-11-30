-module(erlang_actor_booking).
-export([start/0, server/1]).

start() ->
    Pid = spawn(?MODULE, server, [undefined]),
    Pid ! {book, self(), "Patient-A", "10:00 AM"},
    Pid ! {book, self(), "Patient-B", "10:00 AM"},
    Pid ! {book, self(), "Patient-C", "10:00 AM"},
    receive_loop(3).

server(undefined) ->
    receive
        {book, From, Patient, Slot} ->
            From ! {confirmed, Patient, Slot},
            server({Slot, Patient})
    end;
server({BookedSlot, _Owner}) ->
    receive
        {book, From, Patient, Slot} ->
            case Slot =:= BookedSlot of
                true -> From ! {rejected, Patient, Slot};
                false -> From ! {confirmed, Patient, Slot}
            end,
            server({BookedSlot, Patient})
    end.

receive_loop(0) -> ok;
receive_loop(N) ->
    receive
        Message ->
            io:format("~p~n", [Message]),
            receive_loop(N - 1)
    end.
