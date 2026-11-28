
from pathlib import Path

from langchain_community.document_loaders import (
    PyMuPDFLoader,
    TextLoader,
    CSVLoader,
)

from langchain_text_splitters import RecursiveCharacterTextSplitter


class ResumeAnalysis:
    def __init__(self, path):
        self.path = Path(path)

    def get_loader_type(self):
        extension = self.path.suffix.lower()

        loaders = {
            ".pdf": "pdf",
            ".txt": "txt",
            ".csv": "csv",
        }

        return loaders.get(extension)

    def document_loader(self):
        file_type = self.get_loader_type()

        if file_type == "pdf":
            loader = PyMuPDFLoader(str(self.path))

        elif file_type == "txt":
            loader = TextLoader(
                str(self.path),
                encoding="utf-8"
            )

        elif file_type == "csv":
            loader = CSVLoader(
                str(self.path),
                encoding="utf-8"
            )

        else:
            raise ValueError(
                f"Unsupported document type: {file_type}"
            )

        return loader.load()

    def chunking(self, docs, chunk_size=1000, chunk_overlap=150):
        text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=chunk_size,
            chunk_overlap=chunk_overlap,
        )

        chunks = text_splitter.split_documents(docs)

        return chunks
