import {ArrowRight,ArrowUpRight,Check,ChevronRight,ClipboardCheck,FileSearch,GitBranch,Shield,ShieldCheck,Sparkles,Users} from 'lucide-react';
import {Link} from 'react-router-dom';

const steps=[
 {number:'01',icon:FileSearch,title:'Understand the request',description:'Turn an interruption into a clear question, with the context needed to make a thoughtful decision.'},
 {number:'02',icon:ClipboardCheck,title:'Bring evidence forward',description:'Surface relevant policies and guidance, so recommendations are grounded in what your team already knows.'},
 {number:'03',icon:GitBranch,title:'Route to the right human',description:'Use risk and ownership to guide the next step. The authorized person reviews, edits, or escalates.'}
];

function ProductPreview(){
 return <div className="landing-preview-wrap" aria-label="Illustrative decision brief">
  <div className="landing-preview-glow" aria-hidden="true"/>
  <div className="landing-preview-card">
   <div className="preview-toolbar">
    <div className="preview-brand"><span><ShieldCheck size={16}/></span><strong>Decision brief</strong></div>
    <span className="preview-sample">SAMPLE</span>
   </div>
   <div className="preview-request">
    <div className="preview-person">MC</div>
    <div><span className="preview-overline">CUSTOMER SUCCESS · RENEWAL</span><h2>Can we offer a renewal discount?</h2><p>A long-time customer is asking for a lower rate before renewing.</p></div>
   </div>
   <div className="preview-divider"/>
   <div className="preview-insight">
    <div className="preview-insight-icon"><Sparkles size={16}/></div>
    <div><span className="preview-overline">GROUNDED IN TEAM POLICY</span><p>Discounts above the standard limit need Finance review. The renewal policy is the relevant source.</p></div>
   </div>
   <div className="preview-source"><FileSearch size={14}/><span>Renewal policy</span><span className="preview-source-status"><Check size={12}/> Source attached</span></div>
   <div className="preview-review">
    <div className="preview-review-copy"><span><Users size={14}/> HUMAN REVIEW</span><strong>Finance review suggested</strong><small>No decision has been made.</small></div>
    <div className="preview-review-arrow"><ArrowUpRight size={17}/></div>
   </div>
   <div className="preview-foot"><ShieldCheck size={13}/> A person stays in control at every step.</div>
  </div>
  <div className="preview-float preview-float-top"><span className="preview-float-icon"><FileSearch size={15}/></span><span><strong>Evidence first</strong><small>Not guesswork</small></span></div>
  <div className="preview-float preview-float-bottom"><span className="preview-float-icon preview-float-icon--green"><Check size={15}/></span><span><strong>Human decision</strong><small>Always required</small></span></div>
 </div>;
}

export default function Landing(){
 return <div className="landing">
  <header className="landing-nav">
   <Link className="landing-brand" to="/" aria-label="Founder Firewall home"><span className="landing-brand-mark"><Shield size={19}/></span><span>Founder<span>Firewall</span></span></Link>
   <nav aria-label="Main navigation"><a href="#how-it-works">How it works</a><a href="#principles">Our principles</a></nav>
   <Link className="landing-nav-cta" to="/app">Open demo <ArrowUpRight size={15}/></Link>
  </header>

  <main>
   <section className="landing-hero">
    <div className="landing-hero-grid" aria-hidden="true"/>
    <div className="landing-hero-inner">
     <div className="landing-hero-copy">
      <div className="landing-eyebrow"><span className="landing-eyebrow-dot"/> DECISION SUPPORT FOR GROWING TEAMS</div>
      <h1>Give your team answers. <em>Keep people in control.</em></h1>
      <p className="landing-hero-description">Founder Firewall turns repeat questions into evidence-backed decision briefs, so teams can keep moving without routing every exception straight to the founder.</p>
      <div className="landing-hero-actions"><Link className="landing-button landing-button-primary" to="/app">Explore the live demo <ArrowRight size={17}/></Link><a className="landing-button landing-button-secondary" href="#how-it-works">See how it works <ChevronRight size={16}/></a></div>
      <div className="landing-hero-note"><ShieldCheck size={15}/> Public demo · Synthetic data · No automatic approvals</div>
     </div>
     <ProductPreview/>
    </div>
    <div className="landing-hero-bottom"><span>LESS REACTIVE WORK</span><i/><span>MORE DELIBERATE DECISIONS</span><i/><span>HUMANS KEEP THE FINAL SAY</span></div>
   </section>

   <section className="landing-intro" id="how-it-works">
    <div className="landing-section-kicker">A CLEARER WAY TO HANDLE THE EXCEPTIONS</div>
    <div className="landing-intro-heading"><h2>Not another autopilot.<br/><span>A better decision flow.</span></h2><p>Important questions deserve more than a rushed yes or no. Firewall organizes the context, evidence, and ownership around each decision, then leaves the call to a person.</p></div>
    <div className="landing-steps">{steps.map(({number,icon:Icon,title,description})=><article className="landing-step" key={number}><div className="landing-step-top"><span>{number}</span><Icon size={19}/></div><h3>{title}</h3><p>{description}</p><div className="landing-step-line"/></article>)}</div>
   </section>

   <section className="landing-principles" id="principles">
    <div className="landing-principles-copy"><div className="landing-section-kicker landing-section-kicker-light">DESIGNED AROUND HUMAN JUDGMENT</div><h2>Make the process clearer.<br/><span>Keep the decision human.</span></h2><p>Firewall supports the work around a decision: finding relevant guidance, showing uncertainty, and getting the question to the right reviewer. It does not approve, send, or act on anyone's behalf.</p><Link className="landing-principles-link" to="/app">See the workflow in the demo <ArrowRight size={16}/></Link></div>
    <div className="landing-principles-list">
     <div><span><FileSearch size={17}/></span><section><strong>Evidence over assumption</strong><p>Recommendations point back to the knowledge behind them.</p></section><Check size={16}/></div>
     <div><span><GitBranch size={17}/></span><section><strong>Risk-aware routing</strong><p>Higher-stakes or unsupported requests stay with the right reviewer.</p></section><Check size={16}/></div>
     <div><span><Users size={17}/></span><section><strong>People make the call</strong><p>Reviewers can approve, edit, reject, or ask for more information.</p></section><Check size={16}/></div>
    </div>
   </section>

   <section className="landing-final-cta">
    <div><div className="landing-section-kicker">A CALMER WAY TO MOVE WORK FORWARD</div><h2>Give good decisions<br/>room to happen.</h2><p>Take a look around the interactive demo. Switch between synthetic team roles and see how a question becomes a reviewable decision.</p></div>
    <Link className="landing-button landing-button-primary" to="/app">Enter the demo <ArrowRight size={17}/></Link>
   </section>
  </main>
  <footer className="landing-footer"><Link className="landing-brand" to="/"><span className="landing-brand-mark"><Shield size={17}/></span><span>Founder<span>Firewall</span></span></Link><span>Decision intelligence with humans in control.</span><span>Public demo uses synthetic data.</span></footer>
 </div>;
}
