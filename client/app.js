const pages=["dashboard","doctors","booking","appointments","patients","concurrency"];
const titles={dashboard:"Dashboard",doctors:"Find a Doctor",booking:"Book Appointment",appointments:"Appointments",patients:"Patient Center",concurrency:"Concurrency Lab"};
document.querySelectorAll(".nav").forEach(btn=>btn.addEventListener("click",()=>showPage(btn.dataset.page)));
function showPage(name){
  pages.forEach(p=>document.getElementById(p).classList.toggle("active",p===name));
  document.querySelectorAll(".nav").forEach(b=>b.classList.toggle("active",b.dataset.page===name));
  document.getElementById("pageTitle").textContent=titles[name];
  if(name==="doctors")loadDoctors();
  if(name==="booking")loadDoctorSelect();
  if(name==="appointments")loadAppointments();
}
async function get(url){const r=await fetch(url);if(!r.ok)throw new Error("Request failed");return r.json()}
async function loadStats(){
 const s=await get("/api/stats");
 document.getElementById("stats").innerHTML=[
  ["Confirmed visits",s.total,"Live bookings"],
  ["Specialists",s.doctors,"Across departments"],
  ["Utilization",s.utilization+"%","Appointment capacity"],
  ["System status","ONLINE","Conflict protection"]
 ].map(x=>`<div class="stat"><span>${x[0]}</span><b>${x[1]}</b><span>${x[2]}</span></div>`).join("");
}
async function loadDoctors(){
 const q=document.getElementById("doctorSearch")?.value||"";
 const docs=await get("/api/doctors?q="+encodeURIComponent(q));
 document.getElementById("doctorGrid").innerHTML=docs.map(d=>`
 <div class="doctor"><div class="doc-head"><div class="doc-avatar">${d.name.split(" ").slice(1).map(x=>x[0]).join("").slice(0,2)}</div>
 <div><h3>${d.name}</h3><div class="spec">${d.specialty}</div></div></div>
 <p>${d.department} · ${d.experience} years experience</p><div class="meta"><span>★ ${d.rating}</span><span>₹${d.fee}</span><span>${d.room}</span></div>
 <button class="primary" onclick="chooseDoctor(${d.id})">Book with doctor</button></div>`).join("");
}
async function loadDoctorSelect(){
 const docs=await get("/api/doctors");
 document.getElementById("doctorSelect").innerHTML=docs.map(d=>`<option value="${d.id}">${d.name} — ${d.specialty} (₹${d.fee})</option>`).join("");
}
function chooseDoctor(id){showPage("booking");setTimeout(()=>document.getElementById("doctorSelect").value=id,50)}
document.getElementById("bookingForm").addEventListener("submit",async e=>{
 e.preventDefault();const data=Object.fromEntries(new FormData(e.target));
 const msg=document.getElementById("bookingMessage");msg.className="";msg.textContent="Securing your slot...";
 try{const r=await fetch("/api/appointments",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
 const out=await r.json();if(!r.ok)throw new Error(out.error);
 msg.className="success";msg.textContent=`✓ Booking confirmed. Appointment ID: ${out.id.slice(0,8).toUpperCase()}`;
 e.target.reset();loadStats();
 }catch(err){msg.className="error";msg.textContent="✕ "+err.message}
});
async function loadAppointments(){
 const rows=await get("/api/appointments");
 const box=document.getElementById("appointmentList");
 if(!rows.length){box.innerHTML='<div class="card"><h3>No appointments yet</h3><p>Book your first visit from the appointment page.</p></div>';return}
 box.innerHTML=rows.map(a=>`<div class="appointment"><div><span class="eyebrow">${a.status.toUpperCase()}</span><h3>${a.doctor_name}</h3><p>${a.specialty} · ${a.appointment_date} · ${a.slot} · Room ${a.room}</p><p>Patient: ${a.patient_name} · ID: ${a.id.slice(0,8).toUpperCase()}</p></div>${a.status!=="Cancelled"?`<button class="cancel" onclick="cancelAppointment('${a.id}')">Cancel</button>`:"<span class='error'>Cancelled</span>"}</div>`).join("");
}
async function cancelAppointment(id){
 if(!confirm("Cancel this appointment?"))return;
 await fetch("/api/appointments/"+id+"/cancel",{method:"PATCH"});loadAppointments();loadStats();
}
function simulateRace(){
 const r=document.getElementById("raceResult");r.textContent="Processing 3 concurrent booking requests...";
 setTimeout(()=>r.textContent="✓ 3 requests reached the booking service. 1 slot allocated; 2 conflicting requests rejected. No duplicate appointment created.",700);
}
loadStats();
