const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");
const showSignupBtn = document.getElementById("showSignup");
const showLoginBtn = document.getElementById("showLogin");

function switchToSignup() {
    loginForm.classList.add("hidden");
    signupForm.classList.remove("hidden");
    clearMessages();
}

function switchToLogin() {
    signupForm.classList.add("hidden");
    loginForm.classList.remove("hidden");
    clearMessages();
}

showSignupBtn.addEventListener("click", switchToSignup);
showLoginBtn.addEventListener("click", switchToLogin);

function clearMessages() {
    document.getElementById("loginMessage").innerHTML = "";
    document.getElementById("signupMessage").innerHTML = "";
}

function showMessage(element, message, color) {
    if (element) {
        element.innerHTML = message;
        element.style.color = color;
    }
}

loginForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const emailInput = document.getElementById("loginEmail");
    const passwordInput = document.getElementById("loginPassword");
    const msg = document.getElementById("loginMessage");

    if (loginUser(emailInput.value, passwordInput.value)) {
        localStorage.setItem("currentUserEmail", emailInput.value);
        window.location.href = "../html/home.html";
    } 
    else {
        showMessage(msg, "Email or password is incorrect", "red");
        loginForm.reset();
        emailInput.focus();
    }
});

signupForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = document.getElementById("signupName").value;
    const email = document.getElementById("signupEmail").value;
    const password = document.getElementById("signupPassword").value;
    const passwordConfirm = document.getElementById("signupPasswordConfirm").value;
    const msg = document.getElementById("signupMessage");

    if (password !== passwordConfirm) {
        showMessage(msg, "Passwords do not match!", "red");
        return;
    }

    const success = registerUser(name, email, password);

    if (success) {
        showMessage(msg, "Registered successfully!", "green");
        signupForm.reset();
        setTimeout(switchToLogin, 1500);
    } 
    else {
        showMessage(msg, "The user already exists!", "red");
    }
});
