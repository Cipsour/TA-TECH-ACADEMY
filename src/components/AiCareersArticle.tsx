import React, { useEffect } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Cpu, HeartPulse, Wrench } from 'lucide-react';
import { aiCareers } from '../data/articles';
import { directions, evidence, opening, outlook, practice, roleGroups, rolesIntro, sources } from '../data/aiCareers';
import './ai-careers.css';

const sections = [
  ['huong-di', '10 hướng phát triển nghề nghiệp'],
  ['vai-tro', '12 vai trò trong ngành AI'],
  ['thu-suc', 'Em thử sức với nghề nào?'],
  ['nguon', 'Nguồn tham khảo'],
];

function CareerCompass() {
  return <svg className="career-compass" viewBox="0 0 360 260" aria-hidden="true">
    <g fill="none" stroke="#92c9ab">
      <ellipse cx="180" cy="130" rx="171" ry="82" transform="rotate(-24 180 130)" strokeDasharray="4 6"/>
      <circle cx="180" cy="130" r="109" opacity=".35"/>
      <circle cx="180" cy="130" r="88" fill="#14453e" strokeWidth="2"/>
      <circle cx="180" cy="130" r="77" strokeWidth="9" strokeDasharray="1.5 6.56"/>
      <path d="M180 60v140M110 130h140" opacity=".55"/>
    </g>
    <g transform="rotate(33 180 130)">
      <path d="M180 62 201 130 159 130Z" fill="#dafe99"/>
      <path d="M180 62 201 130 180 130Z" fill="#a6d76b"/>
      <path d="M180 198 201 130 159 130Z" fill="#fcfaf0"/>
      <path d="M180 198 201 130 180 130Z" fill="#9fcab9"/>
      <circle cx="180" cy="130" r="10" fill="#143e38" stroke="#fcfaf0" strokeWidth="4"/>
    </g>
    {[Wrench, Cpu, HeartPulse, BookOpen].map((Icon, i) => (
      <g key={i} transform={['translate(61 68)', 'translate(300 55)', 'translate(54 207)', 'translate(298 192)'][i]}>
        <circle r="24" fill={i === 1 || i === 2 ? '#dafe99' : '#faf9f3'}/>
        <Icon x="-12" y="-12" size={24} color="#16483e" strokeWidth={1.8}/>
      </g>
    ))}
  </svg>;
}

export default function AiCareersArticle() {
  // A shared section link can arrive before this lazy-loaded article is mounted.
  useEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, []);

  return <article className="academy career-article">
    <div className="career-shell">
      <a className="career-back" href="/kham-pha"><ArrowLeft size={17}/> Góc khám phá</a>
      <header className="career-cover">
        <div>
          <span>{aiCareers.category} · Bài đọc miễn phí</span>
          <h1>{aiCareers.title}</h1>
          <p>{aiCareers.teaser}</p>
        </div>
        <CareerCompass/>
      </header>
      <div className="career-layout">
        <nav aria-label="Mục lục bài viết">
          <strong>Trong bài này</strong>
          {sections.map(([id, label]) => <a key={id} href={'#' + id}>{label}</a>)}
        </nav>
        <div className="career-text">
          {opening.map(line => <p key={line}>{line}</p>)}
          <aside>{evidence} <a href="#nguon">Xem nguồn</a></aside>
          <section id={sections[0][0]}>
            <h2>{sections[0][1]}</h2>
            <p>{outlook}</p>
            <ol>
              {directions.map(({title, text}) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}
            </ol>
          </section>
          <section id={sections[1][0]}>
            <h2>{sections[1][1]}</h2>
            <p>{rolesIntro}</p>
            {roleGroups.map(group => <div key={group.title} className="career-group">
              <h3>{group.title}</h3>
              <dl>{group.roles.map(([role, task]) => <div key={role}>
                <dt>{role}</dt><dd>{task}</dd>
              </div>)}</dl>
            </div>)}
          </section>
          <section id={sections[2][0]}>
            <h2>{sections[2][1]}</h2>
            {practice.map(([level, task]) => <details key={level}>
              <summary>Bài tập cho {level === 'Sinh viên' ? 'sinh viên' : 'học sinh ' + level}</summary>
              <p>{task}</p>
            </details>)}
            <a className="career-next" href="/huong-nghiep">Khám phá ngành học theo sở thích <ArrowRight size={18}/></a>
          </section>
          <section id={sections[3][0]}>
            <h2>{sections[3][1]}</h2>
            <ul>{sources.map(([name, url]) => <li key={url}><a href={url} target="_blank" rel="noopener noreferrer">{name}</a></li>)}</ul>
          </section>
        </div>
      </div>
    </div>
  </article>;
}
