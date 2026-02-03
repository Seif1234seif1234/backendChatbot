const axios = require("axios");

const { MongoClient, ObjectId } = require("mongodb");

const uri = "mongodb://mongo:cUaEAPNHPhweLMNJHFarAXcYrYSbmBrj@shuttle.proxy.rlwy.net:11341/test?authSource=admin";
const client = new MongoClient(uri);

let collection;

async function connectDB() {
  try {
    await client.connect();
    console.log("Connected to MongoDB");
    const db = client.db("users");
    collection = db.collection("users");
  } catch (err) {
    console.error(err);
  }
}

connectDB();



async function test(req, res) {
    try {
        req.session.username = "seif"
        res.status(201).json(req.session.username);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}


// async function chatbot(req, res) {
//     const key = req.body.key
//     const username = req.body.username
//     try {
//         console.log(req.body.question);
//         const txt = req.body.question
//         newchat = { text: req.body.question, sender: "user" }
//         // await collection.insertOne(newchat);

//         await collection.updateOne(
//                                     { username: username },
//                                     {
//                                         $push: {
//                                         [`chats.${key}`]: { txt, "user" }
//                                         }
//                                     }
//                                 );

//         const response = await axios.post('http://127.0.0.1:5000/api/data', {"quest":req.body.question})
//         newchat = { text: response.data["message"], sender: "bot" }
//         const rep = response.data["message"]
//         // await collection.insertOne(newchat);
//         await collection.updateOne(
//                                     { username: username },
//                                     {
//                                         $push: {
//                                         [`chats.${key}`]: { rep, "bot" }
//                                         }
//                                     }
//                                 );
//         console.log(response.data["message"]);
//         res.json(response.data["message"])
//     } catch (error) {
//         res.json({ error })
//     }
// }



async function chatbot(req, res) {
  let key = req.body.key;
  const username = req.cookies.username;
    console.log(username);
    
  if (key == "new") {
    const user = await collection.findOne({ username });
    if (!user) return res.status(404).json({ error: "User not found" });

    // if (!user.chats || typeof user.chats !== "object") {
    //   user.chats = [];
    // }

    console.log(user.chats);
    
    const numberOfChats = Object.keys(user.chats).length || 0;

    console.log(numberOfChats);
    key = "chat_"+(numberOfChats + 1)
  }

  try {
    console.log(req.body.question);
    const txt = req.body.question;

    await collection.updateOne(
      { username: username },
      {
        $push: {
          [`chats.${key}`]: { text: txt, sender: "user" }
        }
      }
    );

    const response = await axios.post('http://127.0.0.1:5000/api/data', { quest: txt });
    const rep = response.data["message"];

    await collection.updateOne(
      { username: username },
      {
        $push: {
          [`chats.${key}`]: { text: rep, sender: "bot" }
        }
      }
    );

    console.log(rep);
    res.json({ message: rep, key });

  } catch (error) {
    console.error(error);

    }
}


async function getKey(req, res) {
    try {
        const username = req.cookies.username;
        const user = await collection.findOne({ username });
        if (!user) return res.status(404).json({ error: "User not found" });
        const numberOfChats = Object.keys(user.chats).length || 0;
        key = "chat_"+(numberOfChats + 1)
        console.log(key);
        
        res.status(200).json({key})
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
}


async function getUserData(req, res) {
    const username = req.cookies.username;
    if (!username) {
        return res.status(401).json({ error: "Not authenticated" });
    }
    const getDataUsername = await collection.findOne({ username });
    if (!getDataUsername) {
        return res.status(404).json({ error: "Username does not exist" });
    }
    try {
        return res.status(200).json({ chats: getDataUsername.chats })
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
}



async function checkUser(req, res) {
    const username = req.cookies.username;
    if (!username) {
        return res.status(401).json({ error: "Not authenticated" });
    }
    const checkUsername = await collection.findOne({ username });
    console.log(checkUsername);
    
    if (!checkUsername) {
        return res.status(404).json({ error: "Username does not exist" });
    }
    return res.status(200).json({chats: checkUsername.chats})
}

async function addUser(req, res) {
    const username = req.body.username
    const password  = req.body.password
    const nom = req.body.nom

    if (!username || !password || !nom) {
        return res.status(400).json({
            error: "All fields are required"
        });
    }

    const checkUsername = await collection.findOne({ username });
    if (checkUsername) {
        return res.status(409).json({
            error: "Username already exists"
        });
    }
    
    const dataUser = {
                        "nom": nom, 
                        "username": username,
                        "password": password,
                        "chats":[]
                    };
    try {
        await collection.insertOne(dataUser);
        res.cookie("username", username, {
            httpOnly: false,
            maxAge: 7 * 24 * 60 * 60 * 1000,
            sameSite: "lax",
            path: "/"
        });
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
    return res.status(200).json({ok:"ok"})
}

async function getUser(req, res) {
        const username = req.body.username
        const password  = req.body.password

    if (!username || !password) {
        return res.status(400).json({
            error: "All fields are required"
        });
    }

    const checkUsername = await collection.findOne({ username });

    if (!checkUsername || checkUsername.password != password) {
        return res.status(401).json({
            error: "Invalid username or password"
        });
    }

    try {
        res.cookie("username", username, {
            httpOnly: false,
            maxAge: 7 * 24 * 60 * 60 * 1000,
            sameSite: "lax",
            path: "/"
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
    res.status(200).json({ok:"ok"})
}

module.exports = {
    test, chatbot, getUserData, checkUser, addUser, getUser, getKey
};
