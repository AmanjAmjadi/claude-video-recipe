# Prints "x y" (the centre) of the first uiautomator node whose content-desc or text contains a label.
#   python3 find_node.py ui.xml "Switch to"
import re, sys

xml = open(sys.argv[1]).read()
want = sys.argv[2]
for m in re.finditer(r'<node [^>]*>', xml):
    node = m.group(0)
    desc = re.search(r'content-desc="([^"]*)"', node)
    text = re.search(r' text="([^"]*)"', node)
    if (desc and want in desc.group(1)) or (text and want in text.group(1)):
        b = list(map(int, re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', node).groups()))
        print((b[0] + b[2]) // 2, (b[1] + b[3]) // 2)
        break
