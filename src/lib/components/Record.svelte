<script lang="ts">
  import {
    experience,
    schools,
    skills,
    projects,
    study,
    socials,
    email,
    type Dictionary,
  } from '$lib/catalog';
  let { t, resume = false }: { t: Dictionary; resume?: boolean } = $props();
</script>

<div class={['record', { resume }]}>
  {#if resume}
    <h1>Parth Sidhu</h1>
    <p>{t.role}</p>
    <a href={'mailto:' + email}>{email}</a> ·
    <a href={socials.find((x) => x.name === 'GitHub')?.url}>GitHub</a>
    · <a href={socials.find((x) => x.name === 'LinkedIn')?.url}>LinkedIn</a>
    <p>{t.about_me_para2}</p>
  {/if}
  <div class="positions">
    {#if resume}<h2>{t.experience_heading}</h2>{/if}
    {#each experience as [company, role, date, detail]}
      <article>
        <span>{t[date]}</span>
        <div>
          <h3>{t[company]}</h3>
          <strong>{t[role]}</strong>
          <p>{t[detail]}</p>
        </div>
      </article>
    {/each}
  </div>
  <div class="education">
    <h2>{t.education_heading}</h2>
    {#each schools as school}
      <div class="school">
        <strong>{t['edu_' + school + '_degree']}</strong>
        <p>{t['edu_' + school + '_institute']}</p>
      </div>
    {/each}
  </div>
  <details open={resume}>
    <summary>{t.skills_heading}</summary>
    <div class="skills">
      {#each skills as item, i}
        <div>
          <strong>{t['skill_cat' + (i + 1) + '_name']}</strong>
          <p>{item}</p>
        </div>
      {/each}
    </div>
    {#if !resume}<div class="study">
        <strong>{t.currently_learning_heading}</strong>
        {study.map((s) => t['learning_' + s]).join(' · ')}
      </div>{/if}
  </details>
  {#if resume}
    <h2>{t.projects_heading}</h2>
    {#each projects.slice(0, 3) as project}
      <div class="cv-project">
        <strong>{t['project_' + project.id + '_title']}</strong>
        <p>{t['project_' + project.id + '_desc']}</p>
      </div>
    {/each}
  {/if}
</div>

<style>
  .record {
    display: grid;
    grid-template-columns: 1.75fr 1fr;
    gap: 0 4cqw;
    padding: 1.5cqw 1cqw 0;
    font-size: clamp(17px, 1.32cqw, 24px);
    line-height: 1.4;
  }
  article {
    display: grid;
    grid-template-columns: 26% 1fr;
    gap: 1cqw;
    padding: 1.55cqw 0;
    border-bottom: 1px solid;
  }
  article:first-of-type {
    padding-top: 0;
  }
  article:last-child {
    border: 0;
  }
  article span {
    font: 500 max(14px, 1.12cqw) var(--mono);
    color: var(--red);
  }
  h3 {
    font: 400 max(23px, 2.05cqw)/1.25 var(--display);
    margin: 0 0 0.45rem;
  }
  .education {
    border-inline-start: 1px solid;
    padding-inline-start: 3cqw;
  }
  .school,
  .cv-project {
    margin-block: 1rem;
  }
  p {
    margin: 0.3rem 0 0;
  }
  details {
    grid-column: 1/-1;
    border-top: 1.4px solid;
  }
  summary {
    font: 400 max(20px, 1.95cqw) var(--display);
    cursor: pointer;
    padding: 1rem 0;
  }
  summary::marker {
    color: var(--red);
  }
  .study {
    padding-bottom: 1.5rem;
  }
  .study strong {
    margin-inline-end: 10px;
  }
  .skills {
    display: grid;
    gap: 1.4rem;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
    padding-bottom: 1.5rem;
  }
  .resume {
    padding: 0;
    display: block;
    font-size: 18px;
  }
  .resume h1 {
    font: 400 46px var(--display);
    margin: 0;
  }
  .resume h2,
  .resume summary {
    font: 400 25px var(--display);
    border-bottom: 2px solid;
    padding: 0 0 5px;
    margin: 1rem 0;
  }
  .resume h3 {
    font: 700 20px var(--sans);
    margin: 0;
  }
  .resume article {
    padding: 10px 0;
  }
  .resume article span {
    font-size: 15px;
  }
  .resume .education,
  .resume details {
    padding: 0;
    border: 0;
  }
  .resume .skills {
    padding: 0;
  }
  @media (max-width: 800px) {
    .record {
      display: block;
      padding: 0;
    }
    .education {
      border: 0;
      padding: 0;
      margin-top: 1em;
    }
    article,
    article:first-of-type {
      display: block;
      padding: 1em 0;
    }
    h3 {
      margin: 0.35rem 0;
    }
  }
  @media print {
    .record.resume {
      font:
        10pt/1.25 Arial,
        sans-serif;
    }
    .resume h1 {
      font-size: 21pt;
    }
    .resume h2,
    .resume summary {
      font-size: 13pt;
      margin: 7pt 0 3pt;
      list-style: none;
    }
    .resume h3,
    .resume article span {
      font-size: 10pt;
    }
    .resume article,
    .school,
    .cv-project {
      display: block;
      margin: 0;
      padding: 3pt 0;
      break-inside: avoid;
    }
    .resume article span {
      float: right;
    }
    .resume .skills {
      display: block;
    }
    .skills div {
      break-inside: avoid;
    }
    .skills p {
      display: inline;
      margin-inline-start: 4pt;
    }
    p,
    .education {
      margin: 2pt 0;
    }
  }
</style>
