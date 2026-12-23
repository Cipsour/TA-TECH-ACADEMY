import React, { Suspense, lazy, useEffect, useState } from 'react';
import { AdmissionsHome, Careers, ExamPrep, career, olympic } from './components/Admissions';
import type { RequestContext } from './data/programs';
import { RegistrationModal } from './components/RegistrationModal';
import { LoginModal } from './components/LoginModal';
import { AuthProvider, useAuth } from './context/AuthContext';
import type { AuthUser } from './types';
import { pageMeta, routeSlug } from './routes';
import { AI_PATH } from './data/aiLibrary';
import { aiCareers } from './data/articles';

// Tách theo route: trang chủ chỉ tải phần cần cho màn hình đầu (LCP).
// Mỗi component nặng nằm trong chunk riêng, tải khi người dùng mở đúng trang đó.
const WorkflowSection = lazy(() => import('./components/WorkflowSection').then(m => ({ default: m.WorkflowSection })));
const RoadmapTimeline = lazy(() => import('./components/RoadmapTimeline').then(m => ({ default: m.RoadmapTimeline })));
const Discovery = lazy(() => import('./components/Discovery').then(m => ({ default: m.Discovery })));
const AiLearning = lazy(() => import('./components/AiLearning'));
const AiCareersArticle = lazy(() => import('./components/AiCareersArticle'));
const CourseCatalog = lazy(() => import('./components/CourseCatalog').then(m => ({ default: m.CourseCatalog })));
const StudentProjects = lazy(() => import('./components/StudentProjects').then(m => ({ default: m.StudentProjects })));
const AboutUs = lazy(() => import('./components/AboutUs').then(m => ({ default: m.AboutUs })));
const FaqSection = lazy(() => import('./components/FaqSection').then(m => ({ default: m.FaqSection })));
const PlacementTest = lazy(() => import('./components/PlacementTest').then(m => ({ default: m.PlacementTest })));
const OpenClasses = lazy(() => import('./components/School').then(m => ({ default: m.OpenClasses })));
const StaffSchool = lazy(() => import('./components/School').then(m => ({ default: m.StaffSchool })));
const StudentSchool = lazy(() => import('./components/School').then(m => ({ default: m.StudentSchool })));
const ParentVerifiedLookup = lazy(() => import('./components/School').then(m => ({ default: m.ParentVerifiedLookup })));
const ClassChat = lazy(() => import('./components/School').then(m => ({ default: m.ClassChat })));
const QuickChat = lazy(() => import('./components/School').then(m => ({ default: m.QuickChat })));

function RouteFallback() {
  return (
    <div className="academy academy-inner" role="status" aria-live="polite" style={{ minHeight: '50vh', paddingTop: '4rem' }}>
      <p>Đang tải nội dung…</p>
    </div>
  );
}


const studentPortalSlug = 'cong-hoc-vien';
const titles: Record<string,string> = {
  'kham-pha':'Góc khám phá Tin học', 'lop-dang-mo':'Lớp đang mở', courses:'Chương trình & Khóa học', 'huong-nghiep':career, 'luyen-thi':olympic, 'test-dau-vao':'Kiểm tra đánh giá năng lực đầu vào', about:'Giới thiệu', projects:'Sản phẩm học viên',
  workflow:'Quy trình đào tạo', roadmap:'Lộ trình học', 'ai-center':'Trợ lý AI', faq:'Câu hỏi thường gặp',
  [studentPortalSlug]:'Cổng học viên', lms:'Cổng học viên', admin:'Quản trị tuyển sinh',
};

function goToPortal(role: AuthUser['role']) {
  location.assign(role === 'STUDENT' ? '/' + studentPortalSlug : '/admin');
}

function MainLayout() {
  const { user, logout, isLoginModalOpen, closeLoginModal, openLoginModal } = useAuth();
  const page = location.pathname.split('/')[1] || 'home';
  const slug = routeSlug(location.pathname);
  const learning = slug === AI_PATH || slug.startsWith(AI_PATH + '/');
  const [goal,setGoal] = useState<string | null>(null);
  const [context,setContext] = useState<RequestContext>({});
  const [dark,setDark] = useState(()=>localStorage.getItem('theme_mode')==='dark');
  function register(name?:string, details:RequestContext={}) { setContext(details); setGoal(name || titles[page] || 'Tư vấn chọn chương trình'); }
  function portal() {
    if (user) goToPortal(user.role);
    else openLoginModal('STUDENT');
  }
  useEffect(()=>{
    const meta = pageMeta(slug);
    document.title = meta.title;
    const description = document.querySelector('meta[name="description"]');
    if (description) description.setAttribute('content', meta.description);
  },[slug]);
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
  const legacy = !['home','huong-nghiep','luyen-thi','ai-center','kham-pha','test-dau-vao'].includes(page);
  let content;
  switch(page) {
    case 'kham-pha':
      if (slug === aiCareers.slug) content = <AiCareersArticle/>;
      else content = learning ? <AiLearning slug={slug}/> : <Discovery register={register}/>;
      break;
    case 'test-dau-vao': content=<div className="academy"><div className="academy-wrap"><PlacementTest register={register} standalone/></div></div>; break;
    case 'huong-nghiep': content=<Careers register={register}/>; break;
    case 'luyen-thi': content=<><ExamPrep register={register}/><OpenClasses register={register} program="hsg"/></>; break;
    case 'lop-dang-mo': content=<OpenClasses register={register} program={new URLSearchParams(location.search).get('program')||undefined}/>; break;
    case 'courses': content=<><OpenClasses register={register} compact/><CourseCatalog onOpenRegisterModal={register}/></>; break;
    case 'workflow': content=<WorkflowSection onOpenRegisterModal={register}/>; break;
    case 'roadmap': content=<RoadmapTimeline onOpenRegisterModal={register}/>; break;
    case 'about': content=<AboutUs onOpenRegisterModal={register}/>; break;
    case 'faq': content=<FaqSection onOpenRegisterModal={register}/>; break;
    case 'ai-center': content=<ClassChat register={register}/>; break;
    case 'projects': content=<StudentProjects onOpenRegisterModal={register}/>; break;
    case 'lms':
    case studentPortalSlug:
      content = user?.role === 'STUDENT' ? (
        <StudentSchool />
      ) : (
        <div className="academy academy-inner">
          <h1>Cổng học viên &amp; Phụ huynh</h1>
          <p>Học viên đăng nhập bằng tài khoản được cấp khi xếp lớp để học bài và nộp bài tập.</p>
          <button className="primary" onClick={portal}>Đăng nhập tài khoản Học viên</button>
          <ParentVerifiedLookup />
        </div>
      );
      break;
    case 'admin':
      content = user && user.role !== 'STUDENT' ? (
        <StaffSchool />
      ) : (
        <div className="academy academy-inner">
          <h1>Điều hành lớp học &amp; Tuyển sinh</h1>
          <p>Khu vực dành riêng cho Thầy Nguyễn Tuấn Anh và Giáo viên phụ trách lớp.</p>
          <button className="primary" onClick={() => openLoginModal('ADMIN')}>Đăng nhập Quản trị / Giáo viên</button>
        </div>
      );
      break;
    default: content=<AdmissionsHome register={register}/>;
  }
  const programPages = ['courses', 'luyen-thi', 'huong-nghiep', 'roadmap'];
  const navItems: Array<[string, string, boolean]> = [
    ['lop-dang-mo', 'Lớp đang mở', page === 'lop-dang-mo'],
    ['test-dau-vao', 'Test đầu vào (4 phút)', page === 'test-dau-vao'],
    ['courses', 'Chương trình học', programPages.includes(page)],
    ['kham-pha', 'Góc khám phá', page === 'kham-pha'],
  ];
  return <div className={dark ? 'min-h-screen theme-dark' : 'min-h-screen theme-light'}>
    <header className="admission-header"><div><a href="/" className="academy-brand" aria-current={page==='home'?'page':undefined}><span>TA</span> Tech Academy</a>
      <nav aria-label="Chương trình">{navItems.map(([slug, label, isCurrent]) => <a key={slug} href={'/'+slug} aria-current={isCurrent?'page':undefined}>{label}</a>)}</nav>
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
    <main className={legacy && !dark ? 'light-mode' : ''}>
      <Suspense fallback={<RouteFallback/>}>{content}</Suspense>
    </main>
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
    {page!=='ai-center' && !learning && slug!==aiCareers.slug && <Suspense fallback={null}><QuickChat register={register} obscured={!!goal||isLoginModalOpen}/></Suspense>}
    {goal && <RegistrationModal context={context} goal={goal} onClose={()=>setGoal(null)}/>}
    <LoginModal isOpen={isLoginModalOpen} onClose={closeLoginModal} onLoginSuccess={goToPortal}/>
  </div>;
}
export function App() { return <AuthProvider><MainLayout/></AuthProvider>; }
export default App;
