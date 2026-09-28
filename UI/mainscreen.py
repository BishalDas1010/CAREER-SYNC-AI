import hashlib
import random
import time

import streamlit as st


st.set_page_config(
    page_title="PPT AI - Upload & Analyze",
    page_icon="⚡",
    layout="wide",
    initial_sidebar_state="expanded",
)

# ----------------------------------------------------------------------------
# Global styling
# ----------------------------------------------------------------------------
st.markdown(
    """
    <style>
        :root{
            --bg:#0b0e14;
            --panel:#12161f;
            --panel-2:#161b26;
            --border:#232938;
            --purple:#8b5cf6;
            --purple-2:#6d5efc;
            --text:#e7e9ee;
            --muted:#8b93a7;
            --green:#22c55e;
            --teal:#14b8a6;
            --blue:#3b82f6;
            --pink:#ec4899;
            --yellow:#eab308;
        }
        html, body, [data-testid="stAppViewContainer"]{
            background-color: var(--bg) !important;
            color: var(--text);
        }
        [data-testid="stHeader"]{ background: transparent; }
        [data-testid="stSidebar"]{
            background-color: var(--panel);
            border-right: 1px solid var(--border);
        }
        .block-container{ padding-top: 2rem; max-width: 900px; }

        .brand{
            display:flex; align-items:center; gap:.5rem;
            font-weight:700; font-size:1.15rem; color:var(--text);
            margin-bottom: 1.5rem;
        }
        .brand span.dot{
            background: linear-gradient(135deg, var(--purple), var(--purple-2));
            width:28px;height:28px;border-radius:8px;
            display:flex;align-items:center;justify-content:center;
        }
        .nav-item{
            display:flex; align-items:center; gap:.6rem;
            padding:.65rem .8rem; border-radius:10px;
            color: var(--muted); font-size:.92rem; margin-bottom:.35rem;
        }
        .nav-item.active{
            background: linear-gradient(90deg, rgba(139,92,246,.25), rgba(109,94,252,.05));
            color: var(--text); border-left: 3px solid var(--purple);
            font-weight:600;
        }

        .page-title{ font-size:1.6rem; font-weight:700; margin-bottom:0; }
        .page-sub{ color: var(--muted); margin-top:.15rem; margin-bottom:1.3rem; }

        .upload-box{
            border: 2px dashed #3a4258;
            border-radius: 16px;
            background: var(--panel);
            padding: 2.2rem 1rem;
            text-align:center;
        }
        .upload-icon{ font-size:2.2rem; }
        .upload-title{ font-weight:600; margin-top:.4rem; }
        .upload-sub{ color:var(--muted); font-size:.85rem; margin-bottom:.2rem;}
        .upload-hint{ color:var(--muted); font-size:.75rem; margin-top:.6rem;}

        .file-card{
            display:flex; align-items:center; gap:.8rem;
            background: var(--panel); border:1px solid var(--border);
            border-radius: 12px; padding: .8rem 1rem; margin-top:1rem;
        }
        .file-icon{
            background:#e0511833; color:#ff7a45; font-weight:700;
            width:34px;height:34px;border-radius:8px;
            display:flex;align-items:center;justify-content:center;font-size:.75rem;
        }
        .file-name{ font-weight:600; font-size:.92rem; }
        .file-meta{ color: var(--muted); font-size:.78rem; }
        .check{ color:var(--green); font-size:1.2rem; margin-left:auto; }

        div.stButton > button{
            background: linear-gradient(90deg, var(--purple-2), var(--purple));
            color:white; border:none; border-radius:10px;
            padding:.6rem 1rem; font-weight:600; width:100%;
        }
        div.stButton > button:hover{ opacity:.92; color:white; }

        .score-card{
            background: var(--panel); border:1px solid var(--border);
            border-radius:16px; padding:1.4rem; margin-top:1.2rem;
        }
        .score-heading{ display:flex; align-items:center; gap:.5rem; font-weight:700; margin-bottom:1rem;}

        .ring-wrap{ display:flex; align-items:center; gap:1.6rem; flex-wrap:wrap; }
        .ring{
            width:130px; height:130px; border-radius:50%;
            display:flex; align-items:center; justify-content:center;
            position:relative; flex-shrink:0;
        }
        .ring-inner{
            width:100px;height:100px;border-radius:50%;
            background:var(--panel);
            display:flex;flex-direction:column;align-items:center;justify-content:center;
        }
        .ring-score{ font-size:1.7rem; font-weight:800; color:var(--green);}
        .ring-max{ font-size:.7rem; color:var(--muted); margin-top:-4px;}
        .verdict-title{ font-weight:700; color: var(--green); margin-bottom:.2rem;}
        .verdict-text{ color: var(--muted); font-size:.88rem; max-width:360px; }

        .metrics-grid{
            display:grid; grid-template-columns: repeat(3, 1fr); gap:.7rem; margin-top:1.4rem;
        }
        .metric-card{
            background: var(--panel-2); border:1px solid var(--border);
            border-radius:12px; padding:.7rem .8rem;
        }
        .metric-top{ display:flex; align-items:center; gap:.4rem; font-size:.8rem; color:var(--muted);}
        .metric-val{ font-weight:700; font-size:1.05rem; margin-top:.2rem;}

        .detail-card{
            background: var(--panel); border:1px solid var(--border);
            border-radius:16px; padding:1.4rem; margin-top:1.2rem;
        }
        .bar-row{ margin-bottom:1rem; }
        .bar-label-row{ display:flex; justify-content:space-between; font-size:.85rem; margin-bottom:.3rem;}
        .bar-bg{ background:#1e2432; border-radius:6px; height:9px; overflow:hidden;}
        .bar-fill{ height:100%; border-radius:6px; }

        .feedback-summary{
            background: var(--panel); border:1px solid var(--border);
            border-radius:16px; padding:1.1rem 1.4rem; margin-top:1.2rem;
        }
    </style>
    """,
    unsafe_allow_html=True,
)

# ----------------------------------------------------------------------------
# Sidebar
# ----------------------------------------------------------------------------
with st.sidebar:
    st.markdown(
        """
        <div class="brand"><span class="dot">⚡</span> PPT AI</div>
        <div class="nav-item active">⬆️&nbsp; Upload &amp; Analyze</div>
        <div class="nav-item">💬&nbsp; AI Chat</div>
        <div class="nav-item">🕘&nbsp; Message History</div>
        """,
        unsafe_allow_html=True,
    )

# ----------------------------------------------------------------------------
# Header
# ----------------------------------------------------------------------------
top_l, top_r = st.columns([5, 1])
with top_l:
    st.markdown('<div class="page-title">Upload &amp; Analyze Your Presentation</div>', unsafe_allow_html=True)
    st.markdown('<div class="page-sub">Get detailed insights, scores and feedback for your PPT</div>', unsafe_allow_html=True)
with top_r:
    st.markdown(
        '<div style="text-align:right; padding-top:.6rem; color:var(--muted); font-size:.85rem;">👤 You</div>',
        unsafe_allow_html=True,
    )

# ----------------------------------------------------------------------------
# Upload section
# ----------------------------------------------------------------------------
st.markdown(
    """
    <div class="upload-box">
        <div class="upload-icon">☁️</div>
        <div class="upload-title">Upload your PowerPoint File</div>
        <div class="upload-sub">Drag and drop your .ppt or .pptx file here, or click to browse</div>
        <div class="upload-hint">Supported formats: .ppt, .pptx (Max size: 50MB)</div>
    </div>
    """,
    unsafe_allow_html=True,
)

uploaded_file = st.file_uploader(
    "Choose File", type=["ppt", "pptx"], label_visibility="collapsed"
)

if uploaded_file is not None:
    size_mb = len(uploaded_file.getvalue()) / (1024 * 1024)
    st.markdown(
        f"""
        <div class="file-card">
            <div class="file-icon">P!</div>
            <div>
                <div class="file-name">{uploaded_file.name}</div>
                <div class="file-meta">{size_mb:.1f} MB</div>
            </div>
            <div class="check">✅</div>
        </div>
        """,
        unsafe_allow_html=True,
    )

    analyze_clicked = st.button("✨ Analyze Presentation", use_container_width=True)

    if analyze_clicked:
        st.session_state["analyzed"] = True
        st.session_state["file_bytes"] = uploaded_file.getvalue()
        st.session_state["file_name"] = uploaded_file.name

# ----------------------------------------------------------------------------
# Analysis (mocked, deterministic per file so results are stable on rerun)
# ----------------------------------------------------------------------------
def run_analysis(file_bytes: bytes):
    seed = int(hashlib.sha256(file_bytes).hexdigest(), 16) % (10**8)
    rng = random.Random(seed)

    metrics = {
        "Content": rng.randint(78, 95),
        "Structure": rng.randint(75, 92),
        "Visual Design": rng.randint(72, 90),
        "Clarity": rng.randint(80, 96),
        "Language": rng.randint(78, 92),
        "Technical Depth": rng.randint(75, 90),
    }
    details = {
        "Relevance & Depth": rng.randint(80, 95),
        "Logical Flow": rng.randint(75, 90),
        "Visual Elements": rng.randint(78, 92),
        "Language & Clarity": rng.randint(85, 96),
        "Technical Accuracy": rng.randint(78, 90),
    }
    overall = round(sum(metrics.values()) / len(metrics))
    return overall, metrics, details


if st.session_state.get("analyzed"):
    with st.spinner("Analyzing your presentation..."):
        time.sleep(0.4)
        overall, metrics, details = run_analysis(st.session_state["file_bytes"])

    if overall >= 85:
        verdict, verdict_text = "Great Presentation!", "Your presentation is well-structured and informative. A few improvements can make it even better."
        ring_color = "#22c55e"
    elif overall >= 70:
        verdict, verdict_text = "Solid Presentation", "Your presentation covers the basics well. Some refinements would strengthen it further."
        ring_color = "#eab308"
    else:
        verdict, verdict_text = "Needs Work", "Your presentation has room for significant improvement in several areas."
        ring_color = "#ef4444"

    ring_deg = overall / 100 * 360

    st.markdown('<div class="score-card">', unsafe_allow_html=True)
    st.markdown('<div class="score-heading">🏆 Overall Presentation Score</div>', unsafe_allow_html=True)
    st.markdown(
        f"""
        <div class="ring-wrap">
            <div class="ring" style="background: conic-gradient({ring_color} {ring_deg}deg, #232938 0deg);">
                <div class="ring-inner">
                    <div class="ring-score" style="color:{ring_color}">{overall}</div>
                    <div class="ring-max">/ 100</div>
                </div>
            </div>
            <div>
                <div class="verdict-title" style="color:{ring_color}">{verdict}</div>
                <div class="verdict-text">{verdict_text}</div>
            </div>
        </div>
        """,
        unsafe_allow_html=True,
    )

    icons = {
        "Content": "📝", "Structure": "🏗️", "Visual Design": "🎨",
        "Clarity": "💡", "Language": "💬", "Technical Depth": "🔧",
    }
    grid_html = '<div class="metrics-grid">'
    for label, val in metrics.items():
        grid_html += f"""
        <div class="metric-card">
            <div class="metric-top">{icons[label]} {label}</div>
            <div class="metric-val">{val}/100</div>
        </div>
        """
    grid_html += "</div>"
    st.markdown(grid_html, unsafe_allow_html=True)
    st.markdown("</div>", unsafe_allow_html=True)

    # Detailed analysis
    bar_colors = ["#14b8a6", "#3b82f6", "#8b5cf6", "#eab308", "#ec4899"]
    st.markdown('<div class="detail-card">', unsafe_allow_html=True)
    st.markdown('<div class="score-heading">📊 Detailed Analysis</div>', unsafe_allow_html=True)
    for (label, val), color in zip(details.items(), bar_colors):
        st.markdown(
            f"""
            <div class="bar-row">
                <div class="bar-label-row"><span>{label}</span><span style="color:{color}">{val}%</span></div>
                <div class="bar-bg"><div class="bar-fill" style="width:{val}%; background:{color};"></div></div>
            </div>
            """,
            unsafe_allow_html=True,
        )
    st.markdown("</div>", unsafe_allow_html=True)

    # AI feedback summary
    st.markdown('<div class="feedback-summary">', unsafe_allow_html=True)
    with st.expander("💡 AI Feedback Summary", expanded=False):
        st.markdown(
            f"""
            - **Strengths:** Strong content relevance ({details['Relevance & Depth']}%) and clear language ({details['Language & Clarity']}%).
            - **Improve:** Visual elements could be more consistent ({details['Visual Elements']}%) — consider a unified color palette and fewer text-heavy slides.
            - **Flow:** Logical flow scored {details['Logical Flow']}% — a clearer narrative arc between sections would help.
            - **Technical accuracy:** {details['Technical Accuracy']}% — double-check data-heavy slides for consistency.
            """
        )
    st.markdown("</div>", unsafe_allow_html=True)