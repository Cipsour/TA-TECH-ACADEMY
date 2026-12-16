import React, { useEffect, useState } from 'react';
import { AdmissionsHome, Careers, ExamPrep, career, olympic } from './components/Admissions';
import { WorkflowSection } from './components/WorkflowSection';
import { RoadmapTimeline } from './components/RoadmapTimeline';
import { Discovery } from './components/Discovery';
import { CourseCatalog } from './components/CourseCatalog';
import { StudentProjects } from './components/StudentProjects';
import { OpenClasses, StaffSchool, StudentSchool, ClassChat, QuickChat } from './components/School';
import type { RequestContext } from './data/programs';
import { AboutUs } from './components/AboutUs';
import { FaqSection } from './components/FaqSection';
import { AdminCrm } from './components/AdminCrm';
import { RegistrationModal } from './components/RegistrationModal';
import { LoginModal } from './components/LoginModal';
import { PlacementTest } from './components/PlacementTest';
import { AuthProvider, useAuth } from './context/AuthContext';
import { GameCoursePage } from './pages/GameCoursePage';
import { WorseAndWorseCaseStudy } from './pages/WorseAndWorseCaseStudy';

const titles: Record<string,string> = {
  'kham-pha':'Góc khám phá Tin học', 'lop-dang-mo':'Lớp đang mở', courses:'Khóa học', 'huong-nghiep':career, 'luyen-thi':olympic, 'test-dau-vao':'Kiểm tra đánh giá năng lực đầu vào', about:'Giới thiệu', projects:'Sản phẩm học viên',
  workflow:'Quy trình đào tạo', roadmap:'Lộ trình học', 'ai-center':'Trợ lý AI', faq:'Câu hỏi thường gặp',
  lms:'Cổng học viên', admin:'Quản trị tuyển sinh',
  'khoa-hoc':'Khóa học lập trình game 2D', 'case-study':'Case study Worse and Worse',
};
function MainLayout() {
  const { user, logout, isLoginModalOpen, closeLoginModal, openLoginModal } = useAuth();
  const page = location.pathname.split('/')[1] || 'home';
  const [goal,setGoal] = useState<string | null>(null);
  const [context,setContext] = useState<RequestContext>({});
  const [dark,setDark] = useState(()=>localStorage.getItem('theme_mode')==='dark');
  function register(name?:string, details:RequestContext={}) { setContext(details); setGoal(name || titles[page] || 'Tư vấn chọn chương trình'); }
  function portal() {
    if (user) location.assign(user.role==='STUDENT'?'/lms':'/admin');
    else openLoginModal('STUDENT');
  }
  // Trang game 2D tự đặt title/meta riêng (useSeo), không ghi đè ở đây.
  useEffect(()=>{ if (page==='khoa-hoc' || page==='case-study') return; document.title = (titles[page] || 'Học tin học cùng thầy Tuấn Anh')+' | TA Tech Academy'; },[page]);
  useEffect(() => {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('entered-viewport');
        observer.unobserve(entry.target);
      }
    }, { threshold: .12 });
    document.querySelectorAll('.home-scroll-reveal, .discovery-card').forEach(element => observer.observe(element));
    return () => observer.disconnect();
  },[page]);
  const legacy = !['home','huong-nghiep','luyen-thi','ai-center','kham-pha','test-dau-vao','khoa-hoc','case-study'].includes(page);
  let content;
  switch(page) {
    case 'kham-pha': content=<Discovery register={register}/>; break;
    case 'test-dau-vao': content=<div className="academy"><div className="academy-wrap"><PlacementTest register={register} standalone/></div></div>; break;
    case 'huong-nghiep': content=<Careers register={register}/>; break;
    case 'luyen-thi': content=<><ExamPrep register={register}/><OpenClasses register={register} program="hsg"/></>; break;
    case 'lop-dang-mo': content=<OpenClasses register={register} program={new URLSearchParams(location.search).get('program')||undefined}/>; break;
    case 'courses': content=<><OpenClasses register={register}/><CourseCatalog onOpenRegisterModal={register}/></>; break;
    case 'khoa-hoc': content = location.pathname.replace(/\/+$/,'') === '/khoa-hoc/lap-trinh-game-2d' ? <GameCoursePage/> : <AdmissionsHome register={register}/>; break;
    case 'case-study': content=<WorseAndWorseCaseStudy/>; break;
    case 'workflow': content=<WorkflowSection onOpenRegisterModal={register}/>; break;
    case 'roadmap': content=<RoadmapTimeline onOpenRegisterModal={register}/>; break;
    case 'about': content=<AboutUs onOpenRegisterModal={register}/>; break;
    case 'faq': content=<FaqSection onOpenRegisterModal={register}/>; break;
    case 'ai-center': content=<ClassChat register={register}/>; break;
    case 'projects': content=<StudentProjects onOpenRegisterModal={register}/>; break;
    case 'lms': content=user?.role==='STUDENT' ? <StudentSchool/> : <div className="academy academy-inner"><h1>Cổng học viên</h1><p>Đăng nhập để xem bài học của em.</p><button className="primary" onClick={portal}>Đăng nhập</button></div>; break;
    case 'admin': content=user && user.role!=='STUDENT' ? <><StaffSchool/>{user.role==='ADMIN'&&<details><summary className="school">Lịch hẹn đánh giá 1-1 &amp; Bảng dữ liệu CRM mở rộng</summary><AdminCrm/></details>}</> : <AdminCrm/>; break;
    default: content=<AdmissionsHome register={register}/>;
  }
  const navItems: Array<[string, string]> = [
    ['lop-dang-mo', 'Lớp đang mở'],
    ['test-dau-vao', 'Test đầu vào'],
    ['courses', 'Khóa học'],
    ['luyen-thi', 'Luyện thi'],
    ['huong-nghiep', 'Hướng nghiệp'],
    ['kham-pha', 'Góc khám phá'],
  ];
  return <div className={dark ? 'min-h-screen theme-dark' : 'min-h-screen theme-light'}>
    <header className="admission-header"><div><a href="/" className="academy-brand" aria-current={page==='home'?'page':undefined}><span>TA</span> Tech Academy</a>
      <nav aria-label="Chương trình">{navItems.map(([slug, label]) => <a key={slug} href={'/'+slug} aria-current={page===slug?'page':undefined}>{label}</a>)}</nav>
      <button className="portal-link" onClick={portal}>{user ? (user.role==='STUDENT' ? `Lớp của ${user.name.split(' ').slice(-1)[0]}` : `Quản trị (${user.role})`) : 'Cổng học viên'}</button>
      <button
        type="button"
        className="theme-toggle-btn"
        aria-label={dark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
        title={dark ? 'Giao diện sáng' : 'Giao diện tối'}
        onClick={()=>{localStorage.setItem('theme_mode',dark?'light':'dark');setDark(!dark);}}
      >
        {dark ? '☀️ Sáng' : '🌙 Tối'}
      </button>
      <button className="header-register" onClick={()=>register()}>Đăng ký tư vấn</button>
    </div></header>
    <main className={legacy && !dark ? 'light-mode' : ''}>{content}</main>
    <footer className="admission-footer">
      <div className="footer-grid">
        <div className="footer-contact">
          <a href="/" className="footer-brand">TA Tech Academy</a>
          <p>Học lập trình, luyện thi Tin học và khám phá ngành công nghệ.</p>
          <a className="footer-phone" href="tel:0901315275">Gọi 0901 315 275</a>
          <a href="https://zalo.me/0901315275">Nhắn Zalo</a>
        </div>
        <nav aria-labelledby="footer-classes">
          <h2 id="footer-classes">Tìm lớp</h2>
          <a className="footer-primary" href="/lop-dang-mo">Xem lớp đang mở →</a>
          <a href="/roadmap">Lộ trình học</a><a href="/kham-pha">Góc khám phá Tin học</a>
          <a href="/khoa-hoc/lap-trinh-game-2d">Lập trình game 2D từ tranh vẽ</a>
          <a href="/luyen-thi">Luyện thi HSG &amp; Olympic</a>
          <a href="/faq">Câu hỏi thường gặp</a>
        </nav>
        <nav aria-labelledby="footer-academy">
          <h2 id="footer-academy">Tìm hiểu học viện</h2>
          {['about','workflow','projects'].map(key=><a key={key} href={'/'+key}>{titles[key]}</a>)}
        </nav>
      </div>
      <div className="footer-utilities">
        <button onClick={()=>{localStorage.setItem('theme_mode',dark?'light':'dark');setDark(!dark);}}>Giao diện {dark?'sáng':'tối'}</button>
        {user && <button onClick={()=>{logout(); location.assign('/');}}>Đăng xuất</button>}
      </div>
    </footer>
    {page!=='ai-center' && <QuickChat register={register} obscured={!!goal||isLoginModalOpen}/>}
    {goal && <RegistrationModal context={context} goal={goal} onClose={()=>setGoal(null)}/>}
    <LoginModal isOpen={isLoginModalOpen} onClose={closeLoginModal} onLoginSuccess={role=>location.assign(role==='STUDENT'?'/lms':'/admin')}/>
  </div>;
}
export function App() { return <AuthProvider><MainLayout/></AuthProvider>; }
export default App;
