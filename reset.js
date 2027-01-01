// Two steps on one page: ask for a link by email, then choose a new password after opening it.
const openedLink = recovering; // from account.js, read before Supabase clears the address
const askForm = $("auth");
const passwordForm = $("new-password");

askForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const { email } = Object.fromEntries(new FormData(askForm));
  run(askForm.querySelector("button"), async () => {
    await ask(db.auth.resetPasswordForEmail(email, { redirectTo: new URL("dashboard", location.href).href }));
    askForm.reset();
    show("If that email has an account, a link is on its way. It works for one hour.");
  });
});

passwordForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const { password } = Object.fromEntries(new FormData(passwordForm));
  run(passwordForm.querySelector("button"), async () => {
    await ask(db.auth.updateUser({ password }));
    await db.auth.signOut({ scope: "others" }); // anyone who knew the old password is signed out
    location.replace("dashboard");
  }, "new-password-message");
});

if (openedLink) {
  db.auth.getSession().then(({ data }) => {
    if (!data.session) return show("That link has expired or was already used. Ask for a new one.", true);
    askForm.hidden = true;
    passwordForm.hidden = false;
  });
}
