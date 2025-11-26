let courseList = [];
let filteredList = [];

const input = document.getElementById("input");
input.addEventListener("change", parseFile);

const list = document.getElementById("list");
const details = document.getElementById("details");
const error = document.getElementById("error");

const departmentFilter = document.getElementById("department-filter");
const levelFilter = document.getElementById("level-filter");
const creditsFilter = document.getElementById("credits-filter");
const instructorFilter = document.getElementById("instructor-filter");
const sort = document.getElementById("sort");

departmentFilter.addEventListener("change", updateFilters);
levelFilter.addEventListener("change", updateFilters);
creditsFilter.addEventListener("change", updateFilters);
instructorFilter.addEventListener("change", updateFilters);
sort.addEventListener("change", updateFilters);


class Course {
    constructor(courseData) {
        this.id = courseData.id ?? "No Course ID";
        this.title = courseData.title ?? "No Title";
        this.department = courseData.department ?? "No Department";
        this.level = courseData.level ?? 0;
        this.credits = courseData.credits ?? 0;
        this.instructor = courseData.instructor ?? "No Instructor";
        this.description = courseData.description ?? "No Description";
        this.semester = courseData.semester ?? "No Semester";
    }

    static createCourseObjects(parsedJSON) {
        return parsedJSON.filter(element => element && typeof element === "object").map(dataPoint => new Course(dataPoint));
    }

    listLabel() {
        return this.id;
    }

    retrieveDetails() {
        return `
        <div class="details-box">
            <h3>${this.id}</h3>
            <p><strong>Title:</strong> ${this.title}</p>
            <p><strong>Department:</strong> ${this.department}</p>
            <p><strong>Level:</strong> ${this.level}</p>
            <p><strong>Credits:</strong> ${this.credits}</p>
            <p><strong>Instructor:</strong> ${this.instructor}</p>
            <p><strong>Semester:</strong> ${this.semester}</p>
            <p>${this.description}</p>
        </div>
        `;
    }
}

function parseFile(e) {
    clearError();
    const reader = new FileReader();
    const file = e.target.files[0];
    if (!file) {
        showError("No file selected");
        return;
    }

    reader.onload = function() {
        try {
            const dataList = JSON.parse(reader.result);

            if (!Array.isArray(dataList)) {
                throw new Error("JSON must be an array of courses.")
            }

            courseList = Course.createCourseObjects(dataList);
            filteredList = [...courseList];

            if (courseList.length === 0) {
                showError("No valid course data found in JSON.")
                return;
            }

            departmentFilter.length = 1;
            levelFilter.length = 1;
            creditsFilter.length = 1;
            instructorFilter.length = 1;

            createFilterOptions();
            updateFilters();

        } catch (err) {
            showError("Error: Could not load file. Please try again.")

            courseList = [];
            filteredList = [];
            list.innerHTML = "";
            details.innerHTML = "";
        }
        
    };

    reader.onerror = function() {
        showError("Error: Could not read file. Please try again.")
        
        courseList = [];
        filteredList = [];
        list.innerHTML = "";
        details.innerHTML = "";
    };



    reader.readAsText(file);
}

function showError(message) {
    error.textContent = message;
}

function clearError() {
    error.textContent = "";
}

function displayCourseList() {
    list.innerHTML = "";

    filteredList.forEach(course => {
        const p = document.createElement("p");
        p.className = "list-item";
        p.textContent = course.listLabel();

        p.addEventListener("click", () => {
            displayCourseDetails(course);
        });

        list.appendChild(p);
    });
}

function displayCourseDetails(course) {
    details.innerHTML = course.retrieveDetails();
}

function createFilterOptions() {
    const uniqueDepartments = new Set();
    courseList.forEach(course => uniqueDepartments.add(course.department));

    uniqueDepartments.forEach(department => {
        const option = document.createElement("option");
        option.value = department;
        option.textContent = department;
        departmentFilter.appendChild(option);
    });

    const uniqueLevels = new Set();
    courseList.forEach(course => uniqueLevels.add(course.level));

    uniqueLevels.forEach(level => {
        const option = document.createElement("option");
        option.value = level;
        option.textContent = level;
        levelFilter.appendChild(option);
    });

    const uniqueCredits = new Set();
    courseList.forEach(course => uniqueCredits.add(course.credits));

    uniqueCredits.forEach(creditsValue => {
        const option = document.createElement("option");
        option.value = creditsValue;
        option.textContent = creditsValue;
        creditsFilter.appendChild(option);
    });

    const uniqueInstructors = new Set();
    courseList.forEach(course => uniqueInstructors.add(course.instructor));

    uniqueInstructors.forEach(instructor => {
        const option = document.createElement("option");
        option.value = instructor;
        option.textContent = instructor;
        instructorFilter.appendChild(option);
    });
}

function updateFilters() {
    const selectedDepartment = departmentFilter.value;
    const selectedLevel = levelFilter.value;
    const selectedCredits = creditsFilter.value;
    const selectedInstructor = instructorFilter.value;

    filteredList = courseList.filter(course => {
        if (selectedDepartment !== "All" && course.department !== selectedDepartment) {
            return false;
        }

        if (selectedLevel !== "All" && course.level !== Number(selectedLevel)) {
            return false;
        }

        if (selectedCredits !== "All" && course.credits !== Number(selectedCredits)) {
            return false;
        }

        if (selectedInstructor !== "All" && course.instructor !== selectedInstructor) {
            return false;
        }

        return true;
    });
    
    const sortType = sort.value;
    if (sortType === "id(a-z)") {
        filteredList.sort((a,b) => a.id.localeCompare(b.id));
    } else if (sortType === "id(z-a)") {
        filteredList.sort((a,b) => b.id.localeCompare(a.id));
    } else if (sortType ==="title(a-z)") {
        filteredList.sort((a,b) => a.title.localeCompare(b.title));
    } else if (sortType ==="title(z-a)") {
        filteredList.sort((a,b) => b.title.localeCompare(a.title));
    } else if (sortType === "semester(earliest first)") {
        filteredList.sort((a,b) => semesterAsNumber(a.semester)-semesterAsNumber(b.semester));
    } else if (sortType === "semester(latest first)") {
        filteredList.sort((a,b) => semesterAsNumber(b.semester)-semesterAsNumber(a.semester));
    }

    displayCourseList();

    if (filteredList.length>0) {
        displayCourseDetails(filteredList[0]);
    } else {
        details.innerHTML = "No courses match current filters.";
    }
}


function semesterAsNumber(semester) {
    if (!semester) return 5;

    const stringParts = semester.split(" ");
    const term = stringParts[0];
    const year = Number(stringParts[1]) || 0;

    const order = {
        "Winter": 1,
        "Spring": 2,
        "Summer": 3,
        "Fall": 4
    };

    const termAsNumber = order[term] ?? 0;

    return year*10 + termAsNumber;
}











