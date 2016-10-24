/**
 * Created by benyue.liu on 2016/10/20.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Card,Tree,Modal,Steps,Menu,Input,Button,Form,Select,Table,Icon,message} from 'antd';
const Step = Steps.Step;
const FormItem = Form.Item;
const Option = Select.Option;

class ProblemDescriptionBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            sections: []
        };
    }

    render(){
        const {lang} = this.props;
        const {sections} = this.state;
        const divStyle = {
            width: 'auto',
            margin: '-24px',
            minHeight: '200px',
            overflow: 'auto'
        };
        const imgInputStyle = {
            position: 'absolute',
            top: 0,
            left: 0,
            zIndex: 10,
            width: '40px',
            height: '46px',
            opacity: 0
        };
        const imgStyle = {
            maxHeight: '200px',
            maxWidth: '200px'
        };
        let descriptionHtml = [],bottomHtml = '';
        if(sections && sections.length){
            if(sections[sections.length - 1].sectionType != 'text'){
                bottomHtml = <Input key="newAdd" type="textarea" onChange={this.handleAddTextDescriptionChange.bind(this)}/>;
            }
            sections.forEach((section,index) => {
                let contentHtml = '';
                if(section.sectionType == 'text'){
                    if(section.content) {
                        contentHtml = <Input key={'text'+ index} type="textarea" value={section.content} onChange={this.handleEditTextDescriptionChange.bind(this)}/>;
                    }
                }else if(section.sectionType == 'image'){
                    if(section.imageData){
                        contentHtml = <img key={'image'+ index} src={'data:image/jpg;base64,' + section.imageData} alt="" style={imgStyle}/>;
                    }
                }else if(section.sectionType == 'file'){
                    if(section.fileId){
                        contentHtml = <div key={'file'+ index}>
                            {section.fileName}({section.fileSize})
                        </div>;
                    }
                }else if(section.sectionType == 'chart'){

                }
                if(contentHtml){
                    descriptionHtml.push(contentHtml);
                }
            })
        }
        return (
            <div>
                <Card>
                    <div style={divStyle} className="v-description-content">
                        {descriptionHtml}
                        {bottomHtml}
                    </div>
                </Card>
                <ul className="v-description-edit-btn-url">
                    <li><Icon type="area-chart" /></li>
                    <li><Icon type="file" /></li>
                    <li>
                        <input type="file" style={imgInputStyle} onChange={this.handleUploadImageClick.bind(this)}/>
                        <Icon type="picture" />
                    </li>
                </ul>
            </div>
        )
    }

    componentWillMount(){
        const {data} = this.props;
        if(data){
            this.setState({
                sections: data.sections || []
            });
        }
    }

    componentWillReceiveProps(nextProps){
        const {data} = nextProps;
        if(data != this.props.data){
            this.setState({
                sections: data ? data.sections || [] : []
            });
        }
    }

    handleUploadImageClick(e){
        let f = e.target.files[0];
        let reader = new FileReader();
        let self = this,ireg = /image\/.*/i;
        if(f.type && f.type.match(ireg)){
            reader.onload = (function(file) {
                return function(e) {
                    let result = this.result;
                    let data = result.substring(result.indexOf('base64,') + 7);
                    self.addModuleInDescription({sectionType:'image',imageData: data});
                };
            })(f);
            reader.readAsDataURL(f);
        }
    }

    addModuleInDescription(moduleObj){
        if(!moduleObj && !moduleObj.sectionType){
            return;
        }
        const {sections} = this.state;
        console.log('sections',sections);
        console.log('moduleObj',moduleObj);
        let newSections = [];
        if(sections && sections.length){
            newSections = [].concat(sections);
            // let section = newSections[newSections.length - 1];
            // if(section.sectionType == moduleObj.sectionType){
            //     newSections[newSections.length - 1] = moduleObj;
            // }
        }
        //else{
        //     newSections.push(moduleObj);
        // }
        newSections.push(moduleObj);
        this.setState({
            sections: newSections
        });
    }

    handleEditTextDescriptionChange(e){
        console.log('e',e);
    }

    handleAddTextDescriptionChange(e){
        const textObj = {
            sectionType: 'text',
            content: e.target.value
        };
        this.addModuleInDescription(textObj);
    }
}

export default reduxUtility.connectComponent({
    component: ProblemDescriptionBox,
    stateProps: [
        'lang'
    ],
    actionProps: []
});