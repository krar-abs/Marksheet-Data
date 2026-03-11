const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'marksheet.csv');
const csv = fs.readFileSync(filePath, 'utf8').trim();

const lines = csv.split('\n');
const headers = lines[0].split(',');

const subjectColumns = ['Math', 'Science', 'English', 'Computer'];
const subjectIndexes = subjectColumns.map((subject) => headers.indexOf(subject));

function getSubjectResult(cols, passMark = 35) {
  const failedSubjects = subjectColumns.filter((subject) => {
    const idx = headers.indexOf(subject);
    return Number(cols[idx] || 0) < passMark;
  });

  return {
    result: failedSubjects.length === 0 ? 'Pass' : 'Fail',
    failedSubjects: failedSubjects.join(', '),
  };
}

function assignRanksForPassStudents(students) {
  const passStudents = students
    .filter((student) => student.Result === 'Pass')
    .sort((a, b) => b.Total - a.Total);

  let currentRank = 1;

  passStudents.forEach((student, index) => {
    if (index > 0 && student.Total < passStudents[index - 1].Total) {
      currentRank = index + 1;
    }

    student.Rank = currentRank;
  });

  students.forEach((student) => {
    if (student.Result !== 'Pass') {
      student.Rank = '-';
    }
  });

  return students;
}

if (subjectIndexes.some((index) => index === -1)) {
  throw new Error('One or more subject columns are missing in marksheet.csv');
}

const results = lines.slice(1).map((line) => {
  const cols = line.split(',');
  const total = subjectIndexes.reduce((sum, idx) => sum + Number(cols[idx] || 0), 0);
  const subjectResult = getSubjectResult(cols);

  return {
    StudentID: cols[headers.indexOf('StudentID')],
    Name: cols[headers.indexOf('Name')],
    Total: total,
    Result: subjectResult.result,
    FailedSubjects: subjectResult.failedSubjects || '-',
    Rank: '-',
  };
});

const rankedResults = assignRanksForPassStudents(results);

console.table(rankedResults);
