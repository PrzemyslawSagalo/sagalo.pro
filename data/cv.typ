// Light print / ATS variant. Accent = --accent-primary of [data-theme="light-print"] in brand-identity tokens.css (sky-700).
#let accent = rgb("#0369a1")
#let muted = rgb("#475569")
#let cv = json("cv.merged.json")
#let contact = cv.contact
#let links = cv.at("links", default: ())

#set document(title: cv.name + " - CV", author: cv.name)
#set page(paper: "a4", margin: 2cm)
#set text(font: ("DejaVu Sans", "Noto Sans"), size: 10pt, fill: rgb("#0f172a"))
#set list(marker: [-])
#show heading.where(level: 2): it => block(above: 1.4em, below: 0.6em)[
  #set text(fill: accent, size: 10pt, weight: "bold")
  #upper(it.body)
  #line(length: 100%, stroke: 0.5pt + accent)
]

#text(size: 20pt, weight: "bold")[#cv.name] \
#text(size: 11pt, fill: accent)[#cv.title] \
#text(fill: muted)[
  #(
    (
      link("mailto:" + contact.email)[#contact.email],
      link(contact.website)[#contact.website],
      contact.at("phone", default: none),
      contact.at("location", default: none),
      ..links.map(item => link(item.url)[#item.label]),
    )
      .filter(item => item != none)
      .join(" | ")
  )
]

== Summary
#cv.summary

== Experience
#for job in cv.experience [
  *#job.role*, #job.company #h(1fr) #text(fill: muted)[#job.period]
  #list(..job.highlights)
  #v(0.5em)
]

== Skills
#for group in cv.skills [
  *#group.group:* #group.items.join(", ") \
]

#if "education" in cv and cv.education.len() > 0 [
  == Education
  #for item in cv.education [
    *#item.degree*, #item.institution #h(1fr) #text(fill: muted)[#item.period] \
  ]
]

#if "languages" in cv and cv.languages.len() > 0 [
  == Languages
  #cv.languages.map(item => item.name + " (" + item.level + ")").join(" | ")
]

#if "certifications" in cv and cv.certifications.len() > 0 [
  == Certifications
  #for item in cv.certifications [
    *#item.name* — #item.issuer #if "year" in item [ (#item.year) ] \
  ]
]
