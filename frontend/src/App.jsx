import { useState } from "react";
import axios from "axios";

function App() {
  const [page, setPage] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");


  const [userRole, setUserRole] = useState(
    localStorage.getItem("role") || ""
  );

  const [loggedInUserName, setLoggedInUserName] = useState(
    localStorage.getItem("userName") || ""
  );

  const [projects, setProjects] = useState(
    JSON.parse(localStorage.getItem("projects")) || []
  );

  const [tasks, setTasks] = useState(
    JSON.parse(localStorage.getItem("tasks")) || []
  );


  const [projectTitle, setProjectTitle] = useState("");
  const [projectDescription, setProjectDescription] = useState("");

  const [taskTitle, setTaskTitle] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [taskStatus, setTaskStatus] = useState("Pending");

  const token = localStorage.getItem("token");

  
  const handleLogin = async () => {
    try {
      const res = await axios.post("http://localhost:5000/api/auth/login", {
        email,
        password,
      });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", res.data.user.role);
      localStorage.setItem("userName", res.data.user.name);

      setUserRole(res.data.user.role);
      setLoggedInUserName(res.data.user.name);

      setPage("dashboard");
    } catch (error) {
      alert(error.response?.data?.message || "Login Failed");
    }
  };

 
  const handleSignup = async () => {
    try {
      if (!userRole) {
        alert("Please select a role");
        return;
      }

      await axios.post("http://localhost:5000/api/auth/signup", {
        name,
        email,
        password,
        role: userRole,
      });

      setLoggedInUserName(name);

      alert("Signup Successful");
      setPage("login");
    } catch (error) {
      alert(error.response?.data?.message || "Signup Failed");
    }
  };


  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("userName");

    setPage("login");
    setUserRole("");
    setLoggedInUserName("");

    window.location.reload();
  };

  
  const handleCreateProject = () => {
    if (userRole !== "admin") {
      alert("Only Admin can create projects");
      return;
    }

    if (!projectTitle || !projectDescription) {
      alert("Please fill all project details");
      return;
    }

    const newProject = {
      title: projectTitle,
      description: projectDescription,
      assignedBy: loggedInUserName || "Admin",
    };

    const updatedProjects = [...projects, newProject];

    setProjects(updatedProjects);
    localStorage.setItem("projects", JSON.stringify(updatedProjects));

    setProjectTitle("");
    setProjectDescription("");
  };

  
  const handleCreateTask = () => {
    if (userRole !== "admin" && userRole !== "manager") {
      alert("Only Admin or Manager can create tasks");
      return;
    }

    if (!taskTitle || !taskDescription) {
      alert("Please fill all task details");
      return;
    }

    const newTask = {
      title: taskTitle,
      description: taskDescription,
      status: taskStatus,
      assignedBy: loggedInUserName || userRole,
    };

    const updatedTasks = [...tasks, newTask];

    setTasks(updatedTasks);
    localStorage.setItem("tasks", JSON.stringify(updatedTasks));

    setTaskTitle("");
    setTaskDescription("");
    setTaskStatus("Pending");
  };

 
  const totalTasks = tasks.length;
  const pendingTasks = tasks.filter(
    (task) => task.status === "Pending"
  ).length;

  const completedTasks = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const overdueTasks = tasks.filter(
    (task) => task.status === "Overdue"
  ).length;

 
  if ((page === "dashboard" || token) && userRole === "admin") {
    return (
      <div
        style={{
          minHeight: "100vh",
          width: "100vw",
          padding: "40px",
          backgroundColor: "#387389",
          fontFamily: "Arial",
        }}
      >
        <h1 style={{ color: "#df5ac0" }}>
          Welcome Admin, {loggedInUserName}
        </h1>

        <h2>Create Project</h2>

        <input
          type="text"
          placeholder="Project Title"
          value={projectTitle}
          onChange={(e) => setProjectTitle(e.target.value)}
          style={{ padding: "10px", margin: "10px" }}
        />

        <input
          type="text"
          placeholder="Project Description"
          value={projectDescription}
          onChange={(e) => setProjectDescription(e.target.value)}
          style={{ padding: "10px", margin: "10px" }}
        />

        <button onClick={handleCreateProject}>Assign Project</button>

        <h2 style={{ marginTop: "30px" }}>Create Assignment / Test</h2>

        <input
          type="text"
          placeholder="Assignment Title"
          value={taskTitle}
          onChange={(e) => setTaskTitle(e.target.value)}
          style={{ padding: "10px", margin: "10px" }}
        />

        <input
          type="text"
          placeholder="Assignment Description"
          value={taskDescription}
          onChange={(e) => setTaskDescription(e.target.value)}
          style={{ padding: "10px", margin: "10px" }}
        />

        <select
          value={taskStatus}
          onChange={(e) => setTaskStatus(e.target.value)}
          style={{ padding: "10px", margin: "10px" }}
        >
          <option>Pending</option>
          <option>Completed</option>
          <option>Overdue</option>
        </select>

        <button onClick={handleCreateTask}>Assign Task</button>

        <div style={{ marginTop: "40px" }}>
          <h2>Overview</h2>
          <p>Total Projects: {projects.length}</p>
          <p>Total Tasks: {totalTasks}</p>
          <p>Pending Tasks: {pendingTasks}</p>
          <p>Completed Tasks: {completedTasks}</p>
          <p>Overdue Tasks: {overdueTasks}</p>
        </div>

        <button
          onClick={handleLogout}
          style={{
            marginTop: "30px",
            padding: "12px 20px",
            backgroundColor: "red",
            color: "white",
            border: "none",
          }}
        >
          Logout
        </button>
      </div>
    );
  }

  if (
    (page === "dashboard" || token) &&
    (userRole === "member" || userRole === "manager")
  ) {
    return (
      <div
        style={{
          minHeight: "100vh",
          width: "100vw",
          display: "flex",
          fontFamily: "Arial, sans-serif",
          backgroundColor: "#f4f8ff",
        }}
      >
        {/* Sidebar */}
        <div
          style={{
            width: "260px",
            background: "linear-gradient(to bottom, #6253f0, #b452d0)",
            color: "white",
            padding: "30px 20px",
          }}
        >
          <h1
            style={{
              fontSize: "28px",
              marginBottom: "40px",
              textAlign: "center",
            }}
          >
            {loggedInUserName || "Student"} Panel
          </h1>

          <p>Dashboard</p>
          <p>My Projects</p>
          <p>Assignments</p>
          <p>Progress</p>

          <button
            onClick={handleLogout}
            style={{
              marginTop: "30px",
              padding: "12px",
              backgroundColor: "#1e0808",
              color: "white",
              border: "none",
              width: "100%",
            }}
          >
            Logout
          </button>
        </div>

        {/* Main */}
        <div style={{ flex: 1, padding: "40px" }}>
          {/* Header */}
          <div
            style={{
              backgroundColor: "white",
              padding: "25px",
              borderRadius: "16px",
              marginBottom: "30px",
            }}
          >
            <h1 style={{ color: "#191c47" }}>
              Welcome, {loggedInUserName || "Student"}
            </h1>

            <p>
              Manage assignments, projects, and track your academic progress.
            </p>
          </div>

          {/* Stats */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: "20px",
              marginBottom: "30px",
            }}
          >
            {[
              { title: "Total Subjects", count: totalTasks },
              { title: "Pending Work", count: pendingTasks },
              { title: "Completed", count: completedTasks },
              { title: "Overdue", count: overdueTasks },
            ].map((item, index) => (
              <div
                key={index}
                style={{
                  backgroundColor: "white",
                  padding: "20px",
                  borderRadius: "14px",
                  textAlign: "center",
                }}
              >
                <h3>{item.title}</h3>
                <p
                  style={{
                    fontSize: "32px",
                    fontWeight: "bold",
                    color: "#4e54c8",
                  }}
                >
                  {item.count}
                </p>
              </div>
            ))}
          </div>

          {/* Projects */}
          <div
            style={{
              backgroundColor: "white",
              padding: "30px",
              borderRadius: "16px",
              marginBottom: "30px",
            }}
          >
            <h2 style={{ color: "#4e54c8" }}>Assigned Projects</h2>

            {projects.length === 0 ? (
              <p>No projects assigned yet.</p>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2, 1fr)",
                  gap: "20px",
                }}
              >
                {projects.map((project, index) => (
                  <div
                    key={index}
                    style={{
                      backgroundColor: "#f8f9ff",
                      padding: "20px",
                      borderRadius: "14px",
                    }}
                  >
                    <h3>{project.title}</h3>
                    <p>{project.description}</p>
                    <p>Assigned By: {project.assignedBy}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Tasks */}
          <div
            style={{
              backgroundColor: "white",
              padding: "30px",
              borderRadius: "16px",
            }}
          >
            <h2 style={{ color: "#4e54c8" }}>
              Assigned Assignments & Tests
            </h2>

            {tasks.length === 0 ? (
              <p>No assignments yet.</p>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2, 1fr)",
                  gap: "20px",
                }}
              >
                {tasks.map((task, index) => (
                  <div
                    key={index}
                    style={{
                      backgroundColor: "#f8f9ff",
                      padding: "20px",
                      borderRadius: "14px",
                    }}
                  >
                    <h3>{task.title}</h3>
                    <p>{task.description}</p>
                    <p>Status: {task.status}</p>
                    <p>Assigned By: {task.assignedBy}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  
  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100vw",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "linear-gradient(135deg, #7b2ff7, #f107a3, #ff7eb3)",
        fontFamily: "Arial",
      }}
    >
      <div
        style={{
          width: "420px",
          backgroundColor: "white",
          borderRadius: "18px",
          padding: "35px",
          textAlign: "center",
        }}
      >
        <h1>{page === "login" ? "Sign In" : "Sign Up"}</h1>

        {page === "signup" && (
          <input
            type="text"
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{
              width: "100%",
              padding: "14px",
              marginBottom: "14px",
            }}
          />
        )}

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{
            width: "100%",
            padding: "14px",
            marginBottom: "14px",
          }}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{
            width: "100%",
            padding: "14px",
            marginBottom: "14px",
          }}
        />

        {page === "signup" && (
          <select
            value={userRole}
            onChange={(e) => setUserRole(e.target.value)}
            style={{
              width: "100%",
              padding: "14px",
              marginBottom: "14px",
            }}
          >
            <option value="">Select Role</option>
            <option value="admin">Admin</option>
            <option value="manager">Manager</option>
            <option value="member">Member</option>
          </select>
        )}

        <button
          onClick={page === "login" ? handleLogin : handleSignup}
          style={{
            width: "100%",
            padding: "14px",
            backgroundColor: "#7b2ff7",
            color: "white",
            border: "none",
          }}
        >
          {page === "login" ? "Sign In" : "Sign Up"}
        </button>

        <p
          onClick={() => setPage(page === "login" ? "signup" : "login")}
          style={{
            marginTop: "20px",
            cursor: "pointer",
          }}
        >
          {page === "login"
            ? "Don't Have an Account? Sign Up"
            : "Already Have an Account? Sign In"}
        </p>
      </div>
    </div>
  );
}

export default App;