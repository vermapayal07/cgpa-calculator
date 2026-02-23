const rows = document.getElementById("rows");

const gradePoints = {
  "A+": 10,
  "A": 9,
  "B+": 8,
  "B": 7,
  "C+": 6,
  "C": 5,
  "D": 4,
  "F": 0
};
let chart;
// 🌙 DARK MODE
document.getElementById("darkToggle").onclick = () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("darkMode", document.body.classList.contains("dark"));
};

if (localStorage.getItem("darkMode") === "true") {
  document.body.classList.add("dark");
}

// ➕ ADD ROW
function addRow(nameVal="", creditVal="", gradeVal="A+") {

  const tr = document.createElement("tr");

  tr.innerHTML = `
    <td><input type="text" class="subject" placeholder="Subject" value="${nameVal}"></td>

    <td><input type="number" class="credit" value="${creditVal}"></td>

    <td>
      <select class="grade">
        ${Object.keys(gradePoints).map(g =>
          `<option ${g===gradeVal?"selected":""}>${g}</option>`
        ).join("")}
      </select>
    </td>

    <td><button onclick="removeRow(this)">X</button></td>
  `;

  rows.appendChild(tr);
}

// ❌ REMOVE ROW
function removeRow(btn){
  btn.parentElement.parentElement.remove();
  saveData();
}

// 💾 SAVE DATA
function saveData() {
  const data = [];

  document.querySelectorAll("#rows tr").forEach(row => {
    const subject = row.querySelector(".subject").value;
    const credit = row.querySelector(".credit").value;
    const grade = row.querySelector(".grade").value;

    data.push({ subject, credit, grade });
  });

  localStorage.setItem("subjects", JSON.stringify(data));
}

// 📥 LOAD DATA
function loadData() {
  const saved = JSON.parse(localStorage.getItem("subjects"));

  if (saved && saved.length) {
    saved.forEach(s => addRow(s.subject, s.credit, s.grade));
  } else {
    addRow();
  }
}

loadData();

// auto save
document.addEventListener("input", saveData);

// 🧮 CALCULATE
function calculate() {
  const credits = document.querySelectorAll(".credit");
  const grades = document.querySelectorAll(".grade");

  let totalCredits = 0;
  let totalPoints = 0;
  let gradeCount = {};

  for (let i = 0; i < credits.length; i++) {
    const credit = parseFloat(credits[i].value);
    const grade = grades[i].value;

    if (!isNaN(credit)) {
      totalCredits += credit;
      totalPoints += credit * gradePoints[grade];

      gradeCount[grade] = (gradeCount[grade] || 0) + 1;
    }
  }

  if (totalCredits === 0) {
    alert("Enter valid credits");
    return;
  }

  const sgpa = totalPoints / totalCredits;
  const mode = document.getElementById("mode").value;

  let result;

  if (mode === "sgpa") result = sgpa.toFixed(2);
  else if (mode === "cgpa") result = sgpa.toFixed(2);
  else result = (sgpa * 9.5).toFixed(2) + "%";

  document.getElementById("result").innerText = result;
  localStorage.setItem("lastResult", result);

  drawChart(gradeCount);
}
// 🎓 SEMESTER CGPA TRACKER

let semesters = JSON.parse(localStorage.getItem("semesters")) || [];

function addSemester(){
  const input = document.getElementById("semInput");
  const value = parseFloat(input.value);

  if(isNaN(value) || value < 0 || value > 10){
    alert("Enter valid SGPA (0-10)");
    return;
  }

  semesters.push(value);
  localStorage.setItem("semesters", JSON.stringify(semesters));

  input.value="";
  renderSemesters();
}

function renderSemesters(){
  const list = document.getElementById("semList");
  list.innerHTML="";

  semesters.forEach((sem,index)=>{
    const li=document.createElement("li");

    li.innerHTML = `
      Sem ${index+1}: ${sem}
      <button onclick="deleteSemester(${index})" style="background:#ef4444;">X</button>
    `;

    list.appendChild(li);
  });

  calculateCGPA();
}

function deleteSemester(index){
  semesters.splice(index,1);
  localStorage.setItem("semesters", JSON.stringify(semesters));
  renderSemesters();
}

function calculateCGPA(){
  if(semesters.length===0){
    document.getElementById("cgpaResult").innerText="CGPA: 0";
    return;
  }

  const sum = semesters.reduce((a,b)=>a+b,0);
  const cgpa = (sum/semesters.length).toFixed(2);

  document.getElementById("cgpaResult").innerText="CGPA: " + cgpa;
}

renderSemesters();
function drawChart(data){

  const ctx = document.getElementById("gradeChart");

  // canvas not found
  if(!ctx) return;

  // no data to show
  if(Object.keys(data).length === 0) return;

  if(chart){
    chart.destroy();
  }

  chart = new Chart(ctx, {
    type: 'pie',
    data: {
      labels: Object.keys(data),
      datasets: [{
        data: Object.values(data)
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          labels: {
            color: document.body.classList.contains("dark") ? "#fff" : "#000"
          }
        }
      }
    }
  });
}