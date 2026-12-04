"""Reads the emulator's view tree with uiautomator. `center <label>` prints the tap point of the node
whose content-desc is <label>; `focused` prints the content-desc or text of the node that holds focus."""
import subprocess
import sys
import xml.etree.ElementTree as ET


def tree():
    subprocess.run(['adb', 'shell', 'uiautomator', 'dump', '/sdcard/ui.xml'], check=True, capture_output=True)
    xml = subprocess.run(['adb', 'exec-out', 'cat', '/sdcard/ui.xml'], check=True, capture_output=True).stdout
    return ET.fromstring(xml)

