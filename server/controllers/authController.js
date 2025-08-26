
const hardcodedUser = { _id: '60c72b2f9b1d8e1c6c8e4e7e', username: 'author1', password: 'password123' };

exports.login = async (req, res) => {
  const { username, password } = req.body;
  
  if (username === hardcodedUser.username && password === hardcodedUser.password) {
    res.json({ message: 'Login successful', user: { id: hardcodedUser._id, username: hardcodedUser.username } });
  } else {
    res.status(401).json({ message: 'Invalid credentials' });
  }
};