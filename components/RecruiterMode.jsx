/* global React, CD_DATA */
/* ==========================================================================
   Recruiter Mode v2 — verbatim résumé (text + embedded PDF download).
   Every word matches the attached PDF exactly.
   ========================================================================== */

function RecruiterMode({ onExit }) {
  const { trainer } = CD_DATA;
  return (
    <div className="min-h-screen" style={{
      fontFamily: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif",
      background: "#FAFAF7", color: "#111",
    }}>
      <div style={{
        position: "sticky", top: 0, zIndex: 10,
        background: "#111", color: "#FFF",
        padding: "10px 20px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        gap: 12, flexWrap: "wrap", fontSize: 13,
      }}>
        <div>RECRUITER MODE · verbatim résumé</div>
        <div style={{ display: "flex", gap: 8 }}>
          <a href={trainer.resumePdf} download
             style={{ background:"#E6B800", color:"#111", padding:"6px 14px", fontSize:12, fontWeight:600, textDecoration:"none" }}>
            ↓ Download Résumé (PDF)
          </a>
          <a href={trainer.resumePdf} target="_blank" rel="noreferrer"
             style={{ background:"#FFF", color:"#111", padding:"6px 14px", fontSize:12, fontWeight:600, textDecoration:"none" }}>
            Open PDF
          </a>
          <button onClick={onExit}
                  style={{ background:"transparent", color:"#FFF", border:"1px solid #FFF", padding:"6px 14px", fontSize:12, cursor:"pointer" }}>
            ← Back
          </button>
        </div>
      </div>

      <div style={{ maxWidth: 820, margin: "0 auto", padding: "40px 28px 80px" }}>
        {/* HEADER */}
        <h1 style={{ fontSize: 30, margin: 0, fontWeight: 700 }}>Man Patel</h1>
        <div style={{ fontSize: 14, marginTop: 4 }}>
          +91 7069530165  |  <a href="mailto:manpatel240406@gmail.com" style={{ color:"#0051FF" }}>manpatel240406@gmail.com</a>  |  <a href={trainer.linkedin}>LinkedIn</a>  |  <a href={trainer.github}>GitHub</a>
        </div>

        <H>Summary</H>
        <P>Full-stack developer with hands-on experience building production-grade web applications — from Shopify integrations and e-commerce workflows to ML-powered systems. Passionate about crafting scalable backends and intuitive frontends, with a growing interest in applied machine learning and AI-powered systems.</P>

        <H>Education</H>
        <div style={{ display:"flex", justifyContent:"space-between", gap:12, flexWrap:"wrap" }}>
          <div>
            <B>Ganpat University - ICT</B><br/>
            B.Tech CSE - Big Data Analytics<br/>
            CGPA: 9.25
          </div>
          <div style={{ textAlign:"right", color:"#444" }}>
            Ahmedabad, India<br/>
            Sept. 2022 – July 2026
          </div>
        </div>

        <H>Experience</H>

        <RoleHead title="Software Development Intern" right="Dec. 2025 – Present"
                  sub="Quido Fintech Services Pvt. Ltd." subRight="Ahmedabad, India"/>
        <UL items={[
          "Building scalable web applications using Django and React, contributing to Shopify integrations and Stripe payment workflows.",
          "Developing and maintaining RESTful APIs and TypeScript components, improving code reliability and reducing integration errors across payment and e-commerce modules.",
        ]}/>

        <RoleHead title="Web Development Intern" right="June 2024 – July 2024"
                  sub="Synconic Solutions and Services Pvt. Ltd." subRight="Gandhinagar, India"/>
        <UL items={[
          "Built and deployed a React website with JWT-auth APIs and Tailwind CSS, improving UI responsiveness by 25%.",
          "Designed 3+ UI prototypes in Figma and contributed to Django backend development, gaining hands-on full-stack experience across the project lifecycle.",
        ]}/>

        <RoleHead title="Academic Internships" right="June 2023 – Mar. 2024"
                  sub="Ganpat University & Karma Foundation" subRight="Ahmedabad, India"/>
        <UL items={[
          "Across three university-led internships: researched cost-efficient home automation (WSRIP), designed a UV-enabled smart dustbin prototype improving hygiene efficiency by 20% (SSRIP), and collected demographic data from 75+ rural families for targeted development programs (Karma Foundation).",
        ]}/>

        <H>Projects</H>

        <ProjHead title="App Success Analyzer" stack="Python, Flask, XGBoost, LightGBM, Scikit-learn, MongoDB, Tailwind CSS"/>
        <UL items={[
          "Built an ML-powered web app predicting mobile app success from key metrics; automated CSV ingestion, cleaning, preprocessing, and EDA using Flask and Pandas, with OTP-based email auth and a MongoDB-backed prediction history system.",
          "Trained XGBoost (81%), LightGBM (79.8%), and Random Forest (78.5%) models with dynamic model selection; integrated AI/LLM capabilities for insight generation across features including Arena, Advisor, and Blueprint roadmap pages.",
        ]}/>

        <ProjHead title="Doc-EMR" stack="MongoDB, Express.js, Node.js, React, Tailwind CSS"/>
        <UL items={[
          "Programmed a full-stack EMR platform enabling doctors to register, search, and manage 100+ patient records; integrated with an Android app for real-time mobile-based record creation and updates.",
          "Built secure REST APIs with Express and MongoDB, and implemented a responsive UI using React and Tailwind CSS, improving cross-device accessibility by 20%.",
        ]}/>

        <ProjHead title="B’on’ES" stack="React, Golang, MongoDB, Tailwind CSS, Three.js, Python"/>
        <UL items={[
          "Built an e-sports prediction platform with interactive UI, point-based leaderboard, and real-time match tracking; developed a Golang backend with MongoDB and a React/Tailwind CSS frontend with immersive Three.js 3D cursor effects.",
          "Implemented a Python scraper using BeautifulSoup and a scheduler to periodically fetch match data and store it into MongoDb atlas cluster.",
        ]}/>

        <H>Technical Skills</H>
        <P><B>Languages:</B> Python, JavaScript, TypeScript, Java, R, Golang, HTML</P>
        <P><B>Frameworks & Libraries:</B> React, Django, Flask, Node.js, Tailwind CSS</P>
        <P><B>Databases & Services:</B> MySQL, MongoDB, Stripe</P>
        <P><B>Tools & Platforms:</B> Git/GitHub, AWS, Figma, Postman, Hadoop, IBM SPSS Modeler, Jupyter/Colab</P>

        <H>Achievements & Certifications</H>
        <P><B>Academic Rank:</B> Ranked 2nd in the B.Tech CSE (Big Data Analytics) batch at Ganpat University with a CGPA of 9.25.</P>
        <P><B>Certifications:</B></P>
        <UL items={[
          "CCNA: Switching, Routing, and Wireless Essentials — Cisco",
          "CCNA: Introduction to Networks — Cisco",
          "Deep Learning with TensorFlow (ML0120EN) — IBM",
          "Python 101 for Data Science (PY0101EN) — IBM",
          "MapReduce and Yarn (BD0115EN) — IBM",
          "Data Visualization with R (DV0151EN) — BDU",
          "NPTEL: The Joy of Computing Using Python — IIT Madras",
        ]}/>

        {/* Embedded PDF for true verbatim fidelity */}
        <div style={{ marginTop: 48 }}>
          <div style={{ fontSize: 11, letterSpacing:"0.12em", textTransform:"uppercase", color:"#777", marginBottom:10 }}>
            Embedded PDF
          </div>
          <object data={trainer.resumePdf} type="application/pdf" width="100%" height="900"
                  style={{ border:"1px solid #DDD" }}>
            <a href={trainer.resumePdf}>Download the résumé PDF</a>
          </object>
        </div>
      </div>
    </div>
  );
}

function H({ children }) {
  return <div style={{
    fontSize: 12, letterSpacing:"0.14em", textTransform:"uppercase",
    color:"#555", marginTop:28, marginBottom:10,
    borderBottom:"1px solid #DDD", paddingBottom:6,
  }}>{children}</div>;
}
function P({ children }) { return <p style={{ fontSize:14, lineHeight:1.55, margin:"6px 0" }}>{children}</p>; }
function B({ children }) { return <b>{children}</b>; }
function UL({ items }) {
  return <ul style={{ margin:"6px 0 10px", paddingLeft:20, fontSize:14, lineHeight:1.55 }}>
    {items.map((x, i) => <li key={i} style={{ marginBottom: 4 }}>{x}</li>)}
  </ul>;
}
function RoleHead({ title, right, sub, subRight }) {
  return <div style={{ marginTop: 12 }}>
    <div style={{ display:"flex", justifyContent:"space-between", gap:12, flexWrap:"wrap" }}>
      <B>{title}</B><span style={{ color:"#444" }}>{right}</span>
    </div>
    <div style={{ display:"flex", justifyContent:"space-between", gap:12, flexWrap:"wrap", fontStyle:"italic", color:"#444" }}>
      <span>{sub}</span><span>{subRight}</span>
    </div>
  </div>;
}
function ProjHead({ title, stack }) {
  return <div style={{ marginTop: 12 }}>
    <B>{title}</B>  <span style={{ color:"#555" }}>|</span>  <span style={{ fontStyle:"italic", color:"#555" }}>{stack}</span>
  </div>;
}

window.RecruiterMode = RecruiterMode;
