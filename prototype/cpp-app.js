const cppSkillsList = document.querySelector("#cpp-skills-list");

cppSkillsList.innerHTML = CPP_CAREER.skills.map((skill, index) => {

    return `
        <article class="skill-card">

            <div class="skill-title">

                <span class="skill-index">
                    ${String(index + 1).padStart(2, "0")}
                </span>

                <div>
                    <h3>${skill.name}</h3>
                    <p>${skill.description}</p>
                </div>

            </div>

        </article>
    `;

}).join("");