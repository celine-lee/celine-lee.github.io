# Data for papers and patents
entries = [
    ("The Efficiency Gap in Byte Modeling",
     "Celine Lee, Jing Nathan Yan, Chen Liang, Jiaxin Shi, Yin Zhang, Jeremiah Liu, Pengcheng Yin, Fernando Pereira, Ed Chi, Derek Cheng, Alexander M. Rush, Ruoxi Wang",
     "ICML 2026; ICLR 2026 - MMIntelligence Workshop (Oral)",
     "https://arxiv.org/abs/2605.12928",
     "pubs/thumbnails/byte_modeling.png"),

    ("Critical Thinking: Which Kinds of Complexity Govern Optimal Reasoning Length?",
     "Celine Lee, Alexander M. Rush, Keyon Vafa",
     "ACL - Findings; IJCNLP-AACL 2025",
     "https://aclanthology.org/2025.ijcnlp-long.57/#",
     "pubs/thumbnails/complexity.jpg",
     "https://www.youtube.com/watch?v=CxXONtekV3M"),

    ("Commit0: Library Generation from Scratch",
     "Wenting Zhao, Nan Jiang, Celine Lee, Justin T. Chiu, Claire Cardie, Matthias Gallé, Alexander M. Rush",
     "ICLR 2025",
     "https://arxiv.org/pdf/2412.01769",
     "pubs/thumbnails/commit0.jpg"),

    ("Sampling Language from Latent System-2 Reasoning",
     "Celine Lee, Arafat Sultan, Tahira Naseem, Alexander M. Rush, Ramon Fernandez Astudillo",
     "NeurIPS 2024 - System 2 Reasoning at Scale",
     "https://openreview.net/forum?id=OdUqJwu0Gr",
     "pubs/thumbnails/sys2.jpg"),

    ("The Counterfeit Conundrum: Can Code Language Models Grasp the Nuances of Their Incorrect Generations?",
     "Alex Gu, Celine Lee*, Wen-Ding Li*, Naman Jain*, Theo X. Olausson*, Koushik Sen, Armando Solar-Lezama",
     "ACL 2024 - Findings",
     "https://arxiv.org/abs/2402.19475",
     "pubs/thumbnails/counterfeit.jpg"),

    ("Guess & Sketch: Language Model Guided Transpilation",
     "Celine Lee, Abdulrahman Mahmoud, Michal Kurek, Simone Campanoni, David Brooks, Stephen Chong, Gu-Yeon Wei, Alexander Rush",
     "ICLR 2024",
     "https://arxiv.org/abs/2309.14396",
     "pubs/thumbnails/guess_sketch.jpg"),

    ("Mixture of Soft Prompts for Controllable Data Generation",
     "Derek Chen, Celine Lee, Yunan Lu, Domenic Rosati, Zhou Yu",
     "EMNLP 2023 - Findings",
     "https://arxiv.org/abs/2303.01580",
     "pubs/thumbnails/soft_prompts.jpg"),

    ('<a href="https://medium.com/@celine.y.lee/fast-earley-parsing-2216fb0909a3">Batched Vectorized Earley Parsing</a>',
     "Celine Lee, Alexander M. Rush",
     "MASC-SLL 2023",
     "pubs/Batched Vectorized Earley Parsing (MASC Poster).pdf",
     "pubs/thumbnails/earley.jpg"),

    ("A Survey on Semantic Parsing for Machine Programming",
     "Celine Lee, Justin Gottschlich, Dan Roth",
     "KDD Workshop 2021 - PLP",
     "https://arxiv.org/abs/2105.03317",
     "pubs/thumbnails/semantic_survey.jpg")
]

patents = [
    "METHODS AND APPARATUS TO IMPROVE DATA QUALITY FOR ARTIFICIAL INTELLIGENCE (USPTO App. No. 17/540050)",
    "METHODS AND APPARATUS TO TRAIN MODELS FOR PROGRAM SYNTHESIS (USPTO App. No. 17/551170)",
    "METHODS AND APPARATUS TO DETERMINE REFINED CONTEXT FOR SOFTWARE BUG DETECTION AND CORRECTION (USPTO App. No. 17/554918)",
    "METHODS, APPARATUS, AND ARTICLES OF MANUFACTURE TO GENERATE COMMAND LISTS TO BE OFFLOADED TO ACCELERATOR CIRCUITRY (USPTO App. No. 17/559556)"
]

# HTML generation
pub_item_template = '''
<div style="display: flex; align-items: flex-start; margin-bottom: 20px;">
  <img src="{img}" alt="pub thumbnail" width="60" height="60" style="margin-right: 15px; border-radius: 5px;">
  <div>
    <b>{title}</b><br>
    <i>{authors}</i><br>
    {venue}<br>
    <a href="{url}" target="_blank">Link</a>
  </div>
</div>
'''
pub_item_w_vid_template = '''
<div style="display: flex; align-items: flex-start; margin-bottom: 20px;">
  <img src="{img}" alt="pub thumbnail" width="60" height="60" style="margin-right: 15px; border-radius: 5px;">
  <div>
    <b>{title}</b><br>
    <i>{authors}</i><br>
    {venue}<br>
    <a href="{url}" target="_blank">Link</a>. <a href="{video}" target="_blank">Video</a>. 
  </div>
</div>
'''

html_output = '<h2>Publications</h2>\n'
for data in entries:
    if len(data) == 5:
      title, authors, venue, url, img = data
      authors_bolded = authors.replace("Celine Lee", "<b>Celine Lee</b>")
      html_output += pub_item_template.format(title=title, authors=authors_bolded, venue=venue, url=url, img=img)
    elif len(data) == 6:
      title, authors, venue, url, img, video = data
      authors_bolded = authors.replace("Celine Lee", "<b>Celine Lee</b>")
      html_output += pub_item_w_vid_template.format(title=title, authors=authors_bolded, venue=venue, url=url, img=img, video=video)
html_output += '<h2>Patents</h2>\n<ul>'
for patent in patents:
    html_output += f'<li>{patent}</li>'
html_output += '</ul>'

html_output = """<html>
<head>
  <title>Celine Lee</title>
</head>
<body bgcolor="#f9f9f9" text="#000000" style="margin:10px; padding:10px; font-family: Helvetica, sans-serif;">
  <div class="image-txt-container">
    <a href="https://celine-lee.github.io">
      <img src="https://avatars2.githubusercontent.com/u/22714518?v=3&s=400" style="float: left; margin-right: 15px; padding: 3px;" width="150" height="150" alt="a recent pic">
    </a>
    <table style="table-layout: fixed; width: 70%;">
      <tbody>
        <tr>
          <td>
            <h1>Celine Lee</h1>
          </td>
        </tr>
        <tr>
          <td>I am a researcher at <a href="https://ashler.com">Ashler</a>. We are an applied research lab building for AEC and the physical world.</td>
        </tr> 
        <tr>
          <td>I earned my PhD from Cornell University, where I was advised by <a href="http://rush-nlp.com">Sasha Rush</a>. I have worked with fantastic teams at Google Deepmind, Figma AI, IBM TJ Watson, Intel Labs, and the University of Pennsylvania (advised by <a href="https://www.cis.upenn.edu/~danroth/">Dan Roth</a>). I devote energy to teaching and education; in Spring 2025, I was an Adjunct Instructor at the Mohamed Bin Zayed University of AI, and in Summer 2023 taught the Cornell's Break Through Tech Program.</td>
        </tr>
        <tr>
          <td><a href="https://scholar.google.com/citations?user=F27S1VcAAAAJ&hl=en">Google Scholar</a>.</td>
        </tr>
      </tbody>
    </table>
  </div>
""" + html_output + """
   <h2>News</h2>
    <ul>
      <li><i>May 2026</i> - I graduated with my PhD! I had the honor of <a href="https://medium.com/@celine.y.lee/my-cornell-tech-2026-commencement-speech-d5635e13f77b">speaking at the Cornell Tech graduation</a>.</li>
      <li><i>April 2026</i> - I co-organized the <a href="https://verifai-workshop.github.io/">VerifAI 2</a> workshop @ ICLR 2026.</li>
      <li><i>October 2025</i> - I gave an invited talk at the <a href="https://www.lmvisionscolm.com/">Visions Workshop</a> @ COLM 2025.</li>
      <li><i>April 2025</i> - I co-organized the <a href="https://verifai-workshop.github.io/">VerifAI: AI Verification in the Wild</a> workshop @ ICLR 2025.</li>
      <li><i>March 2025</i> - I am honored to be recognized as an <a href="https://mlcommons.org/2025/06/2025-mlc-rising-stars/">ML & Systems Rising Star</a>!</li>
      <li><i>January 2025</i> - I will be an Adjunct Instructor at <a href="https://mbzuai.ac.ae/">MBZUAI</a> for the semester!</li>
      <li><i>June 2024</i> - I was interviewed by Jennifer Sheffield for the Cognitive Computation Group Blog. <a href="https://ccgblog.seas.upenn.edu/2024/06/interview-with-celine-lee-ccg-2019-2020/">Interview link.</a></li>
      <li><i>October 2021</i> - I was interviewed by Dr. Justin Gottschlich on the Machine Programming & Technology channel. <a href="https://www.youtube.com/watch?v=1BMIbFXG2r8">Video</a></li>
    </ul>
    
    <h2>Misc.</h2>
      <ul><a href="library.html">Library of writings, zines, some arts and crafts.</a></ul>
      <ul>A running <a href="party.html">list of what-to-do ideas when you need some inspiration</a>. Use them if that's fun for you</ul>
      <ul>I like <a href="soup.html">soup a lot</a>.</ul>
      <ul><a href="mii_channel_knockoff/index.html">Join the channel</a>.</ul>
  </body>
</html>
"""

with open("index.html", "w", encoding="utf-8") as f:
    f.write(html_output)

print("HTML written to index.html")
