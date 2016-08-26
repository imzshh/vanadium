/**
 * Created by benyue.liu on 2016/8/25.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Modal,Radio,Menu,Checkbox,Input,message} from 'antd';

const fontFamilyList = [{value:'SimSun',name: '宋体'},{value:'SimHei',name: '黑体'},{value:'Microsoft YaHei',name:'微软雅黑'},{value:'Microsoft JhengHei',name:'微软正黑体'},
    {value:'NSimSun',name:'新宋体'},{value:'DFKai-SB',name:'标楷体'},{value:'FangSong',name:'仿宋'},{value:'KaiTi',name:'楷体'},
    {value:'FangSong_GB2312',name: '仿宋_GB2312'},{value:'KaiTi_GB2312',name: '楷体_GB2312'}];
const fontSizeList = [10,11,12,13,14,15,16,17,18,19,20,21,22];
const fontStyleList = [{value:{fontStyle: 'normal'},name:'常规'},{value:{fontStyle: 'italic'},name:'斜体'},{value:{fontWeight: 'bold'},name:'粗体'},
                        {value:{fontWeight: 'bold',fontStyle: 'oblique'},name:'粗偏斜体'}];

class FontTypeModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            deleteLineChecked: false,
            underLineChecked: false,
            fontFamily: '',
            fontSize: '',
            fontStyle: '',
            fontStyleName: '',
            familyName: ''
        }
    }

    render(){
        const {lang,visible} = this.props;
        const {deleteLineChecked,underLineChecked,fontFamily,fontSize,fontStyle,familyName,fontStyleName} = this.state;
        let familyMenu = [],fontSizeMenu = [],fontStyleMenu = [];
        fontFamilyList.forEach((family,index) => {
            let familyStyle = {
                fontFamily: family.value
            };
            let familyItem = <Menu.Item key={family.value}><span style={familyStyle}>{family.name}</span></Menu.Item>;
            familyMenu.push(familyItem);
        });
        fontSizeList.forEach((size,index) => {
            let fontSizeStyle = {
                fontSize: size
            };
            let fontSizeItem = <Menu.Item key={size}><span style={fontSizeStyle}>{size}</span></Menu.Item>;
            fontSizeMenu.push(fontSizeItem);
        });
        fontStyleList.forEach((style,index) => {
            let fontStyle = style.value;
            let fontStyleItem = <Menu.Item key={index}><span style={fontStyle}>{style.name}</span></Menu.Item>;
            fontStyleMenu.push(fontStyleItem);
        });
        let fontType = {
            fontFamily: fontFamily,
            fontSize: fontSize ? parseInt(fontSize) : 'inherit',
            fontStyle: fontStyleList[fontStyle].fontStyle || 'normal',
            fontWeight: fontStyleList[fontStyle].fontWeight || 'normal',
        };
        if(deleteLineChecked){
            fontType.textDecoration = 'line-through';
        }
        if(underLineChecked){
            fontType.textDecoration = 'underline';
        }
        return(
            <Modal title={lang.fontType} visible={visible} onOk={this.handleOk.bind(this)} onCancel={this.handleCancel.bind(this)}>
                <div className="v-font-setting-modal">
                    <ul>
                        <li className="v-li">
                            <Input value={familyName} onChange={this.handleFontFamilyInputChange.bind(this)}/>
                            <div className="v-font-setting-menu">
                                <Menu selectedKeys={[fontFamily]} onSelect={this.handleSelectFamilyClick.bind(this)}>
                                    {familyMenu}
                                </Menu>
                            </div>
                        </li>
                        <li className="v-li">
                            <Input value={fontSize} onChange={this.handleFontSizeInputChange.bind(this)}/>
                            <div className="v-font-setting-menu">
                                <Menu selectedKeys={[fontSize]} onSelect={this.handleSelectFontSizeClick.bind(this)}>
                                    {fontSizeMenu}
                                </Menu>
                            </div>
                        </li>
                        <li className="v-li">
                            <Input value={fontStyleName} onChange={this.handleFontStyleInputChange.bind(this)}/>
                            <div className="v-font-setting-menu">
                                <Menu selectedKeys={[fontStyle]} onSelect={this.handleSelectFontStyleClick.bind(this)}>
                                    {fontStyleMenu}
                                </Menu>
                            </div>
                        </li>
                    </ul>
                    <div className="v-font-result">
                        <Checkbox checked={deleteLineChecked} onChange={this.handleDeleteLineChange.bind(this)}>{lang.deleteLine}</Checkbox>
                        <Checkbox checked={underLineChecked} onChange={this.handleUnderLineChange.bind(this)}>{lang.underline}</Checkbox>
                    </div>
                    <div className="v-font-example" style={fontType}>
                        {lang.fontType}
                    </div>
                </div>
            </Modal>
        )
    }

    handleFontFamilyInputChange(e){
        this.setState({
            familyName: e.target.value
        });
        fontFamilyList.forEach(family => {
            if(family.name == e.target.value){
                this.setState({
                    fontFamily: family.value
                });
            }
        });
    }

    handleFontSizeInputChange(e){
        this.setState({
            fontSize: e.target.value
        });
    }

    handleFontStyleInputChange(e){
        this.setState({
            fontStyleName: e.target.value
        });
        fontStyleList.forEach((style,index) => {
            if(style.name == e.target.value){
                this.setState({
                    fontStyle: index
                });
            }
        });
    }

    handleSelectFamilyClick(item){
        this.setState({
            fontFamily: item.key
        });
        fontFamilyList.forEach(family => {
            if(family.value == item.key){
                this.setState({
                    familyName: family.name
                });
            }
        });
    }

    handleSelectFontSizeClick(item){
        this.setState({
            fontSize: item.key
        });
    }

    handleSelectFontStyleClick(item){
        this.setState({
            fontStyle: item.key,
            fontStyleName: fontStyleList[item.key].name
        });
    }

    handleDeleteLineChange(e){
        const {underLineChecked} = this.state;
        this.setState({
            deleteLineChecked: e.target.checked
        });
    }

    handleUnderLineChange(e){
        const {deleteLineChecked} = this.state;
        if(deleteLineChecked && e.target.checked){

        }
        this.setState({
            underLineChecked: e.target.checked
        });
    }

    handleOk(){
        const {onChange,onShowModal} = this.props;
        const {fontName,fontSize,fontStyle,deleteLineChecked,underLineChecked} = this.state;
        if(onChange){
            let fontType = {
                fontName: fontName,
                fontSize: fontSize ? parseInt(fontSize) : 'inherit',
                fontStyle: fontStyle,
            };
            if(deleteLineChecked){
                fontType.textDecoration = '';
            }
            if(underLineChecked && deleteLineChecked){
                fontType.textDecoration = 'underline line-through';
            }
            onChange(fontType);
        }
        if(onShowModal){
            onShowModal(false);
        }
    }

    handleCancel(){
        const {onShowModal} = this.props;
        if(onShowModal){
            onShowModal(false);
        }
    }
}

export default reduxUtility.connectComponent({
    component: FontTypeModal,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});