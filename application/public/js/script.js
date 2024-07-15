const username = document.getElementById('username');
const password = document.getElementById('password');
const passwordTwo = document.getElementById('password2');
const email = document.getElementById('email');
const form = document.getElementById('register-form');
const gallery = document.getElementById('gallery');
const arr = [username, password, passwordTwo, email];

if (form) {
    username.addEventListener("input", (event) => {
        
        if (username.value.length < 3) {
            usernameerror1.innerHTML = "Username must be at least 3 characters long"; 
            usernameerror1.style.display = "block";
        }
        else {
            usernameerror1.style.display = "none";
        }

        if (username.value.match(/^[a-zA-Z]/)) {
            usernameerror2.style.display = "none";
        }
        else {
            usernameerror2.innerHTML = "Username must start with a letter";
            usernameerror2.style.display = "block";
        }
    });

    password.addEventListener("input", (event) => {
        validatePassword(password);

        function validatePassword(password) {
            if (password.value.length < 8) {
                passworderror.innerHTML = "Password must be at least 8 characters long";
                passworderror.style.display = "block";
            }
            else {
                passworderror.style.display = "none";
            }

            if (!/[^a-zA-Z0-9]/.test(password.value)) {
                passworderror2.innerHTML = "Password must contain at least one special character";
                passworderror2.style.display = "block";
            }
            else {
                passworderror2.style.display = "none";
            }

            if(!/[A-Z]/.test(password.value)) {
                passworderror3.innerHTML = "Password must contain at least one uppercase letter";
                passworderror3.style.display = "block";
            }
            else {
                passworderror3.style.display = "none";
            }

            if(!/[0-9]/.test(password.value)) {
                passworderror4.innerHTML = "Password must contain at least one number";
                passworderror4.style.display = "block";
            }
            else {
                passworderror4.style.display = "none";
            }
        }

    });

    passwordTwo.addEventListener("input", (event) => {
        validatePassword2(passwordTwo);

        function validatePassword2(passwordTwo) {
            if (!/[^a-zA-Z0-9]/.test(passwordTwo.value)) {
                password2error2.innerHTML = "Password must contain at least one special character";
                password2error2.style.display = "block";
            }
            else {
                password2error2.style.display = "none";
            }

            if(!/[A-Z]/.test(passwordTwo.value)) {
                password2error3.innerHTML = "Password must contain at least one uppercase letter";
                password2error3.style.display = "block";
            }
            else {
                password2error3.style.display = "none";
            }

            if(!/[0-9]/.test(passwordTwo.value)) {
                password2error4.innerHTML = "Password must contain at least one number";
                password2error4.style.display = "block";
            }
            else {
                password2error4.style.display = "none";
            }

            if (password.value != passwordTwo.value) {
                password2error5.innerHTML = "Passwords do not match";
                password2error5.style.display = "block";
            }
            else {
                password2error5.style.display = "none";
            }
        }
    });

    email.addEventListener("input", (event) => {
        if (!email.value.match(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/)) {
            emailerror.innerHTML = "Invalid email address";
            emailerror.style.display = "block";
        }
        else {
            emailerror.style.display = "none";
        }
    });

    form.addEventListener("submit", (event) => {
        const errors = document.querySelectorAll(".regerror");
        let errorVisible = false;

        errors.forEach((error) => {
            if (error.style.display === "block") {
                errorVisible = true;
            }
        });

        if (errorVisible) {
            event.preventDefault();
            alert("Please fix the errors before submitting the form");
        }
    });
}

if (gallery) {
    var imgCount = 0;
    var imgCountDiv = document.createElement('p');
    
    async function getData() {
        const response = await fetch("https://jsonplaceholder.typicode.com/albums/2/photos");
        const data = await response.json();
        for(let i = 0; i < data.length; i++) {
            const div = document.createElement('div');
            const titlediv = document.createElement('div');
            const img = document.createElement('img');
            const p = document.createElement('p');
            const h4 = document.createElement('h4');
            div.classList.add('gallery-item');
            titlediv.classList.add('gallery-title');
            h4.innerHTML = "ID: " + data[i].id;
            img.src = data[i].url;
            p.innerHTML = data[i].title;
            div.appendChild(img);
            titlediv.appendChild(h4);
            titlediv.appendChild(p);
            div.appendChild(titlediv);
            gallery.appendChild(div);
            imgCount++;
            
        }
        imgCountDiv.innerHTML = "Total images: " + imgCount;
        photocount.appendChild(imgCountDiv);
    }
    
    gallery.addEventListener("click", (event) => {
        //get the closest div that was clicked
        const div = event.target.closest('.gallery-item');
        if (div) {
            fade(event);
        }
    });
    
    function fade(event) {
        const item = event.target.closest('.gallery-item'); // Ensure we target the gallery item
        if (item && !item.isFading) { // Check if a gallery item was indeed clicked and not already fading
            item.isFading = true; // Mark as fading
            item.style.opacity = 1;
            (function fade() {
                if ((item.style.opacity -= .05) < 0) {
                    item.style.display = 'none'; // Hide the gallery item
                    if(item.style.display === 'none') {
                        if (!item.hasCounted) { // Check if imgCount has been decremented for this item
                            imgCount--;
                            imgCountDiv.innerHTML = "Total images: " + imgCount;
                            item.hasCounted = true; // Mark that imgCount has been decremented for this item
                        }
                    }
                } else {
                    requestAnimationFrame(fade); // Continue fading
                }
            })();
        }
    }
    getData();
}



const hamburgerMenu = document.querySelector(".hamburger-menu");
const nav = document.querySelector(".nav");

hamburgerMenu.addEventListener("click", () => {
    nav.classList.toggle("active")
});


