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

import uuid from 'node-uuid';
import ViewImageOriginalModal from './ViewImageOriginalModal';
import SetDescriptionChartModal from './SetDescriptionChartModal';
import ChartDescriptionBox from './ChartDescriptionBox';
import ViewBigChartModal from './ViewBigChartModal';

class IssueDescriptionBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            sections: [],
            viewImageModalVisible: false,
            viewChartModalVisible: false,
            setChartModalVisible: false,
            viewImageData: null,
            viewChartData: null,
            selectedTextIndex: undefined
        };
    }

    render(){
        const {lang,isEdit} = this.props;
        const {sections,viewImageModalVisible,viewImageData,setChartModalVisible,viewChartData,viewChartModalVisible} = this.state;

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
        let descriptionHtml = [],bottomHtml = '',inputHtml = '';
        if(sections && sections.length){
            if(isEdit && sections[sections.length - 1].sectionType != 'text'){
                // bottomHtml = <Input key="newAdd" autosize={true} type="textarea" onBlur={this.handleAddTextDescriptionBlur.bind(this)}/>;
                bottomHtml = <p contentEditable="true" key="newAdd" style={{width: '100%',minHeight:'50px'}} ></p>;
            }
            sections.forEach((section,index) => {
                let contentHtml = '';
                if(section.sectionType == 'text'){
                    if(section.content) {
                        if(isEdit){
                            contentHtml = <Input key={'text'+ index} autosize={true} type="textarea" value={section.content}
                                                 onChange={(e) => {this.handleTextValueChange(e,index)}}/>;
                        }else{
                            contentHtml = <div key={'text'+ index}>{section.content}</div>;
                        }
                    }
                }else if(section.sectionType == 'image'){
                    if(section.imageData){
                        contentHtml = <img key={'image'+ index} src={'data:image/jpg;base64,' + section.imageData} alt="" style={imgStyle} onClick={(e) => {
                            this.handleViewImageOriginalClick(e,section.imageData);
                        }}/>;
                    }
                }else if(section.sectionType == 'file'){
                    if(section.fileId){
                        contentHtml = <div key={'file'+ index}>
                            {section.fileName}({section.fileSize})
                        </div>;
                    }
                }else if(section.sectionType == 'chart'){
                    const style = {
                        display: 'inline-block',
                        height: 200,
                        width: 200
                    };
                    const chartSet = Object.assign({},section.chartSet,{tooltip: false});
                    if(section.metricSet){
                        contentHtml = <ChartDescriptionBox key={'chart'+ index} style={style} chartId={section.chartId} data={section.metricSet} chartSet={chartSet} animation={false}
                                                               onClick={this.handleViewBigChartClick.bind(this)}/>;
                    }
                }
                if(contentHtml){
                    descriptionHtml.push(contentHtml);
                }
            })
        }else{
            if(isEdit){
                inputHtml = <Input key="noData" autosize={true} type="textarea" onBlur={this.handleAddTextDescriptionBlur.bind(this)}/>;
            }
        }
        return (
            <div>
                <Card>
                    <div style={divStyle} className="v-description-content">
                        {descriptionHtml}
                        {inputHtml}
                        {bottomHtml}
                    </div>
                    <ViewImageOriginalModal image={viewImageData} visible={viewImageModalVisible} onShowModal={this.handleCloseViewImageOriginalModal.bind(this)}/>
                    <SetDescriptionChartModal isEdit={isEdit} data={viewChartData} visible={viewChartModalVisible} onChange={this.handleReSetChartData.bind(this)} onShowModal={this.handleCloseViewChartModal.bind(this)}/>
                </Card>
                {
                    isEdit ?
                        <ul className="v-description-edit-btn-url">
                            <li onClick={this.handleShowChartModalClick.bind(this)}>
                                <Icon type="area-chart" />
                                <SetDescriptionChartModal isEdit={true} visible={setChartModalVisible} onChange={this.handleGetChartSetData.bind(this)} onShowModal={this.handleShowOrHideChartModal.bind(this)}/>
                            </li>
                            <li>
                                <Icon type="file" />
                                <input type="file" style={imgInputStyle} onChange={this.handleUploadFileClick.bind(this)}/>
                            </li>
                            <li>
                                <Icon type="picture" />
                                <input type="file" style={imgInputStyle} onChange={this.handleUploadImageClick.bind(this)}/>
                            </li>
                        </ul> : ''
                }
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

    handleReSetChartData(data){
        const chartObj = {
            sectionType: 'chart' ,
            chartId: data.chartId,
            metricSet: data.metricSet,
            chartSet: data.chartSet
        };
        this.addModuleInDescription(chartObj);
    }

    handleGetChartSetData(data){
        const chartObj = {
            sectionType: 'chart' ,
            chartId: data.chartId || uuid.v1(),
            metricSet: data.metricSet,
            chartSet: data.chartSet
        };
        this.addModuleInDescription(chartObj);
    }

    handleViewBigChartClick(data){
        this.setState({
            viewChartModalVisible: true,
            viewChartData: data
        });
    }

    handleCloseViewChartModal(visible){
        this.setState({
            viewChartModalVisible: visible,
            viewChartData: null
        });
    }

    handleShowChartModalClick(){
        this.setState({
            setChartModalVisible: true
        })
    }

    handleShowOrHideChartModal(visible){
        this.setState({
            setChartModalVisible: visible
        });
    }

    handleViewImageOriginalClick(e,image){
        e = e || window.event;
        e.stopPropagation();
        if(image){
            this.setState({
                viewImageModalVisible: true,
                viewImageData: image
            });
        }
    }

    handleCloseViewImageOriginalModal(visible){
        this.setState({
            viewImageModalVisible: visible,
            viewImageData: null
        });
    }

    handleUploadFileClick(e){
        const f = e.target.files[0];
        const reg = /text\/.*/i;
        if(f && f.type && f.type.match(reg)){
            const fileObj = {
                sectionType: 'file' ,
                fileId: uuid.v1(),
                fileName: f.name,
                fileSize: f.size
            };
            this.addModuleInDescription(fileObj);
        }
    }

    handleUploadImageClick(e){
        let f = e.target.files[0];
        let reader = new FileReader();
        let self = this,reg = /image\/.*/i;
        if(f && f.type && f.type.match(reg)){
            reader.onload = (function(file) {
                return function(e) {
                    let result = this.result;
                    let data = result.substring(result.indexOf('base64,') + 7);
                    self.addModuleInDescription({sectionType:'image',imageData: data,imageId: uuid.v1()});
                };
            })(f);
            reader.readAsDataURL(f);
        }
    }

    handleTextValueChange(e,index){
        const textObj = {
            sectionType: 'text',
            content: e.target.value
        };
        this.addModuleInDescription(textObj,index);
    }

    addModuleInDescription(moduleObj,selectedTextIndex){
        if(!moduleObj && !moduleObj.sectionType){
            return;
        }
        const {sections} = this.state;
        let newSections = [];
        if(sections && sections.length){
            newSections = [].concat(sections);
            if(selectedTextIndex || selectedTextIndex === 0){
                newSections[selectedTextIndex] = moduleObj;
            }else{
                let section = newSections[newSections.length - 1];
                if(section.sectionType == moduleObj.sectionType && section.sectionType == 'text'){
                    newSections[newSections.length - 1] = moduleObj;
                }else{
                    newSections.push(moduleObj);
                }
            }
        } else{
            newSections.push(moduleObj);
        }
        const {onChange} = this.props;
        if(onChange){
            onChange({sections: newSections});
        }
        this.setState({
            sections: newSections
        });
    }

    handleAddTextDescriptionBlur(e){
        if(!e.target.value){
            return;
        }
        const textObj = {
            sectionType: 'text',
            content: e.target.value
        };
        this.addModuleInDescription(textObj);
    }
}

export default reduxUtility.connectComponent({
    component: IssueDescriptionBox,
    stateProps: [
        'lang'
    ],
    actionProps: []
});