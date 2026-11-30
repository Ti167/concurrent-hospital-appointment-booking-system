package main

import (
	"fmt"
	"sync"
	"sync/atomic"
)

func main() {
	var bookings atomic.Int64
	var wg sync.WaitGroup

	for i := 0; i < 100; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			bookings.Add(1)
		}()
	}
	wg.Wait()

	fmt.Println("Atomic booking counter:", bookings.Load())
}
