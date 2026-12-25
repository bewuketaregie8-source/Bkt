const menuButton = document.querySelector(".menu-button");
const navigation = document.querySelector(".main-nav");

menuButton.addEventListener("click", () => {
  const isOpen = navigation.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

navigation.addEventListener("click", (event) => {
  if (event.target.matches("a")) {
    navigation.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  }
});

document.querySelector("#year").textContent = new Date().getFullYear();

const searchInput = document.querySelector("#student-search");
const gradeFilter = document.querySelector("#grade-filter");
const directoryStatus = document.querySelector("#directory-status");
const studentResults = document.querySelector("#student-results");

document.querySelector(".directory-filters").addEventListener("submit", (event) => {
  event.preventDefault();
});

function renderStudents(students) {
  const query = searchInput.value.trim().toLocaleLowerCase();
  const selectedGrade = gradeFilter.value;
  const filteredStudents = students.filter((student) => {
    const searchableText = [student.name, student.grade, ...student.interests]
      .join(" ")
      .toLocaleLowerCase();
    return searchableText.includes(query) && (!selectedGrade || student.grade === selectedGrade);
  });

  studentResults.replaceChildren();
  for (const student of filteredStudents) {
    const card = document.createElement("article");
    card.className = "student-card";

    const name = document.createElement("h3");
    name.textContent = student.name;
    const grade = document.createElement("p");
    grade.className = "student-grade";
    grade.textContent = student.grade;
    const interests = document.createElement("p");
    interests.className = "student-interests";
    interests.textContent = student.interests.join(" · ");

    card.append(name, grade, interests);
    studentResults.append(card);
  }

  directoryStatus.textContent = filteredStudents.length === 0
    ? (students.length === 0
      ? "There are no approved student profiles to show yet."
      : "No profiles match your search. Try a different name, interest, or grade.")
    : `${filteredStudents.length} ${filteredStudents.length === 1 ? "profile" : "profiles"} found.`;
}

async function loadStudentDirectory() {
  try {
    const response = await fetch("data/students.json");
    if (!response.ok) {
      throw new Error(`Directory request failed with status ${response.status}`);
    }

    const students = await response.json();
    if (!Array.isArray(students) || students.some((student) =>
      typeof student.name !== "string" ||
      typeof student.grade !== "string" ||
      !Array.isArray(student.interests) ||
      student.interests.some((interest) => typeof interest !== "string")
    )) {
      throw new Error("The student directory data has an invalid format");
    }

    const grades = [...new Set(students.map((student) => student.grade))].sort();
    for (const grade of grades) {
      const option = document.createElement("option");
      option.value = grade;
      option.textContent = grade;
      gradeFilter.append(option);
    }

    searchInput.addEventListener("input", () => renderStudents(students));
    gradeFilter.addEventListener("change", () => renderStudents(students));
    renderStudents(students);
  } catch (error) {
    console.error("Could not load the student directory.", error);
    directoryStatus.textContent = "Student profiles could not be loaded. Please try again later.";
  }
}

loadStudentDirectory();
