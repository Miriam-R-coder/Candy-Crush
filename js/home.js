setTimeout (checkAuth,300);

function displayGreeting() {
    const greetingElement = document.getElementById("userGreeting");
    if (!greetingElement) return;

    const currentHour = new Date().getHours();
    let greetingText = "";

    if (currentHour >= 6 && currentHour < 12) {
        greetingText = "Good morning";
    } 
    else if (currentHour >= 12 && currentHour < 18) {
        greetingText = "Good afternoon";
    } 
    else if (currentHour >= 18 && currentHour < 22) {
        greetingText = "Good evening";
    } 
    else {
        greetingText = "Good night";
    }

    const allUsers = getUsers();
    const currentUserEmail = localStorage.getItem("currentUserEmail");
    const foundUser = allUsers.find(u => u.email === currentUserEmail);
    const userName = foundUser.name;

    greetingElement.innerText = greetingText + ", " + userName;
}

document.addEventListener("DOMContentLoaded", displayGreeting);

function logOut(){
    localStorage.removeItem("currentUserEmail");
    window.location.href = "../html/welcome.html";
}