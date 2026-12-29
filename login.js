const userFormLogin = document.getElementById("user_form_login");
const adminFormLogin = document.getElementById("admin_form_login");
const CreateUserForm = document.getElementById("create_user_form_register");

const newUserPassword = document.getElementById("new_password");
const confirmUserPassword = document.getElementById("confirm_password");

// Retrieve file handle
const getFileHandle = async () => {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction("fileHandles", "readonly");

    const request = transaction.objectStore("fileHandles").get("userFile");

    request.onsuccess = () => {
      db.close();
      resolve(request.result);
    };

    request.onerror = () => {
      db.close();
      reject(request.error);
    };
  });
};

let fileHandle;

const selectUserFile = async () => {
  const files = await window.showOpenFilePicker({
    types: [
      {
        description: "Text Files",
        accept: {
          "text/plain": [".txt"],
        },
      },
    ],
  });

  fileHandle = files[0];

  await saveFileHandle(fileHandle);

  console.log("User file selected and handle saved!");
};

const initializeUserFile = async () => {
  fileHandle = await getFileHandle();

  if (!fileHandle) {
    console.log("No user file connected yet.");
    return;
  }

  const permission = await fileHandle.queryPermission({
    mode: "readwrite",
  });

  console.log("File permission:", permission);
};

document.addEventListener("DOMContentLoaded", initializeUserFile);

const ensureFileAccess = async () => {
  if (!fileHandle) {
    await selectUserFile();
    return;
  }

  let permission = await fileHandle.queryPermission({
    mode: "readwrite",
  });

  if (permission !== "granted") {
    permission = await fileHandle.requestPermission({
      mode: "readwrite",
    });
  }

  if (permission !== "granted") {
    throw new Error("File permission not granted!");
  }
};

const saveUser = async (user) => {
  await ensureFileAccess();

  const file = await fileHandle.getFile();
  const content = await file.text();

  const users = content.trim() ? JSON.parse(content) : [];

  users.push(user);

  const writable = await fileHandle.createWritable();

  await writable.write(JSON.stringify(users, null, 2));

  await writable.close();

  console.log("User saved successfully!");
};

const getUsers = async () => {
  await ensureFileAccess();

  const file = await fileHandle.getFile();
  const content = await file.text();

  return content.trim() ? JSON.parse(content) : [];
};

const handleCreateUser = async (event) => {
  event.preventDefault();

  if (newUserPassword.value !== confirmUserPassword.value) {
    alert("Password doesn't match!");
    return;
  }

  try {
    const formData = new FormData(CreateUserForm);

    const firstName = formData.get("firstName");
    const lastName = formData.get("lastName");

    const email = formData.get("email").trim().toLowerCase();

    const newPassword = formData.get("newPassword");

    const users = await getUsers();

    const userExists = users.some((user) => user.email === email);

    if (userExists) {
      alert("User already exists!");
      return;
    }

    const newUser = {
      firstName,
      lastName,
      email,
      newPassword,
    };

    await saveUser(newUser);

    alert("User created successfully!");

    CreateUserForm.reset();
  } catch (error) {
    console.error(error);
    alert("Unable to create user.");
  }
};

const handleUserLogin = async (event) => {
  event.preventDefault();

  try {
    const formData = new FormData(userFormLogin);
    const email = formData.get("email").trim().toLowerCase();
    const password = formData.get("password");
    console.log(email, password);

    const users = await getUsers();

    const user = users.find(
      (user) => user.email === email && user.newPassword === password,
    );

    if (!user) {
      alert("Invalid email or password!");
      return;
    }

    userFormLogin.reset();
  } catch (error) {
    console.error(error);
    alert("Unable to access user file.");
  }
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
