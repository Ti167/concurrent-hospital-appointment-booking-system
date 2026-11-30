package main

import (
	"fmt"
	"sync"
)

type Booking struct {
	Patient string
	Slot    string
}

type BookingService struct {
	mu      sync.Mutex
	booked  map[string]Booking
	results chan string
}

func (s *BookingService) Book(patient, slot string) {
	s.mu.Lock()
	defer s.mu.Unlock()

	if _, exists := s.booked[slot]; exists {
		s.results <- fmt.Sprintf("REJECTED: %s could not book %s", patient, slot)
		return
	}
	s.booked[slot] = Booking{Patient: patient, Slot: slot}
	s.results <- fmt.Sprintf("CONFIRMED: %s booked %s", patient, slot)
}

func main() {
	s := &BookingService{booked: make(map[string]Booking), results: make(chan string, 3)}
	var wg sync.WaitGroup

	for _, patient := range []string{"Patient-A", "Patient-B", "Patient-C"} {
		wg.Add(1)
		go func(p string) {
			defer wg.Done()
			s.Book(p, "10:00 AM")
		}(patient)
	}

	wg.Wait()
	close(s.results)

	for result := range s.results {
		fmt.Println(result)
	}
}
