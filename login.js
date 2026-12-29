const userFormLogin = document.getElementById("user_form_login");
const adminFormLogin = document.getElementById("admin_form_login");
const CreateUserForm = document.getElementById("create_user_form_register");

const newUserPassword = document.getElementById("new_password");
const confirmUserPassword = document.getElementById("confirm_password");

let fileHandle;

const selectUserFile = async () => {
  const files = await win;
};
const saveUser = async (user) => {
  // Ask user to select user.txt
  if (!fileHandle) {
    if (!window.showOpenFilePicker) {
      alert("Your browser does not support File System Access API");
      return;
    }
    fileHandle = await window
      .showOpenFilePicker({
        types: [
          {
            description: "Text Files",
            accept: { "text/plain": [".txt"] },
          },
        ],
      })
      .then((files) => files[0]);
  }

  // Read existing data
  const file = await fileHandle.getFile();
  const content = await file.text();

  const users = content.trim() ? JSON.parse(content) : [];

  // Add new user
  users.push(user);

  // Write updated data
  const writable = await fileHandle.createWritable();
  await writable.write(JSON.stringify(users, null, 2));
  await writable.close();

  console.log("user saved successfully");
};

const getUsers = async () => {
  if (!fileHandle) return [];

  const file = await fileHandle.getFile();
  const content = await file.text();

  return JSON.parse(content);
};

const handleUserLogin = async (event) => {
  event.preventDefault();

  const formData = new FormData(userFormLogin);
  const email = formData.get("email").trim().toLowerCase();
  const password = formData.get("password");
  console.log(email, password);

  const users = await getUsers();

  console.log(users);

  userFormLogin.reset();
};

const handleAdminLogin = (event) => {
  event.preventDefault();

  const formData = new FormData(adminFormLogin);
  const email = formData.get("adminEmail").trim().toLowerCase();
  const password = formData.get("adminPassword");
  console.log(email, password);

  adminFormLogin.reset();
};

const handleCreateUser = (event) => {
  event.preventDefault();

  if (newUserPassword.value !== confirmUserPassword.value) {
    alert("Password doesn't match!");
    return;
  }

  const formData = new FormData(CreateUserForm);
  const firstName = formData.get("firstName");
  const lastName = formData.get("lastName");
  const email = formData.get("email");
  const newPassword = formData.get("newPassword").trim();
  const confirmPassword = formData.get("confirmPassword").trim();

  const newUser = {
    firstName,
    lastName,
    email,
    newPassword,
  };

  saveUser(newUser);

  CreateUserForm.reset();
};
