use std::sync::Arc;
use tokio::sync::Mutex;

#[tokio::main]
async fn main() {
    let booked = Arc::new(Mutex::new(false));
    let mut tasks = Vec::new();

    for patient in ["Patient-A", "Patient-B", "Patient-C"] {
        let state = Arc::clone(&booked);
        tasks.push(tokio::spawn(async move {
            let mut slot = state.lock().await;
            if !*slot {
                *slot = true;
                println!("CONFIRMED: {} received 10:00 AM", patient);
            } else {
                println!("REJECTED: {} because 10:00 AM is occupied", patient);
            }
        }));
    }

    for task in tasks {
        task.await.unwrap();
    }
}
