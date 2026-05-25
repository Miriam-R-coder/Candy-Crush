function checkAuth() {
    const currentUser = localStorage.getItem("currentUserEmail");
    if (!currentUser) {
        window.location.href = "../html/welcome.html";
    }
}

function getUsers() {
    let data = localStorage.getItem("users");
    if (!data) {
        return [];
    }
    let usersArray = JSON.parse(data);
    return usersArray;
}

function saveUsers(users) {
    let dataText = JSON.stringify(users);
    localStorage.setItem("users", dataText);
}

function registerUser(name, email, password) {
    let users = getUsers();
    
    for (let i = 0; i < users.length; i++) {
        if (users[i].email === email) {
            return false;
        }
    }
    
    let newUser = {
        name: name,
        email: email,
        password: password,
        maxScore: 0
    };
    
    users.push(newUser);
    saveUsers(users);
    return true;
}

function loginUser(email, password) {
    let users = getUsers();
    for (let i = 0; i < users.length; i++) {
        if (users[i].email === email && users[i].password === password) {
            return users[i];
        }
    }
    return null;
}

function syncHighScoreToUsersArray(newScore) {
    let users = getUsers();
    let currentUserEmail = localStorage.getItem("currentUserEmail");
    
    for (let i = 0; i < users.length; i++) {
        if (users[i].email === currentUserEmail) {
            users[i].maxScore = newScore;
            break;
        }
    }
    saveUsers(users);
}

function getTopThreeScores() {
    let users = getUsers();
    users.sort(function(a, b) {
        return b.maxScore - a.maxScore;
    });
    return users.slice(0, 3);
}