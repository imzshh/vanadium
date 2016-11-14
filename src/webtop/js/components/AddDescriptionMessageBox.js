/**
 * Created by benyue.liu on 2016/11/7.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Card,Modal,Input,Icon,Button,message} from 'antd';
import uuid from 'node-uuid';
import SetDescriptionChartModal from './SetDescriptionChartModal';

class AddDescriptionMessageBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            setChartModalVisible: false
        }
    }

    render() {
        const {setChartModalVisible} = this.state;
        const imgInputStyle = {
            position: 'absolute',
            top: 0,
            left: 0,
            zIndex: 10,
            width: '40px',
            height: '46px',
            opacity: 0
        };
        return (
            <ul className="v-description-edit-btn-ul">
                <li onClick={this.handleShowChartModalClick.bind(this)}>
                    <Icon type="area-chart"/>
                    <SetDescriptionChartModal isEdit={true} visible={setChartModalVisible}
                                              onChange={this.handleGetChartSetData.bind(this)}
                                              onShowModal={this.handleShowOrHideChartModal.bind(this)}/>
                </li>
                <li>
                    <Icon type="file"/>
                    <input type="file" style={imgInputStyle} onChange={this.handleUploadFileClick.bind(this)}/>
                </li>
                <li>
                    <Icon type="picture"/>
                    <input type="file" style={imgInputStyle} onChange={this.handleUploadImageClick.bind(this)}/>
                </li>
                <li onClick={this.handleAddTextDescriptionClick.bind(this)}>
                    <Icon type="file-text"/>
                </li>
            </ul>
        )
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

    handleAddTextDescriptionClick(){
        const {onSet} = this.props;
        const textObj = {
            sectionType: 'text',
            content: ''
        };
        if(onSet){
            onSet(textObj);
        }
    }

    handleGetChartSetData(data){
        const {onSet} = this.props;
        const chartObj = {
            sectionType: 'chart' ,
            chartId: data.chartId || uuid.v1(),
            chartData: data.chartData,
            chartSet: data.chartSet,
            title: data.title,
            temporaryTitle: data.temporaryTitle,
            modelId: data.modelId,
            chartType: data.chartType
        };
        if(onSet){
            onSet(chartObj);
        }
    }

    handleUploadFileClick(e){
        const {onSet} = this.props;
        const f = e.target.files[0];
        const reg = /text\/.*/i;
        if(f && f.type && f.type.match(reg)){
            const fileObj = {
                sectionType: 'file' ,
                fileId: uuid.v1(),
                fileName: f.name,
                fileSize: f.size
            };
            if(onSet){
                onSet(fileObj);
            }
        }
    }

    handleUploadImageClick(e){
        const {onSet} = this.props;
        let f = e.target.files[0];
        let reader = new FileReader();
        let reg = /image\/.*/i;
        if(f && f.type && f.type.match(reg)){
            reader.onload = (function(file) {
                return function(e) {
                    let result = this.result;
                    let data = result.substring(result.indexOf('base64,') + 7);
                    if(onSet){
                        onSet({sectionType:'image',imageData: data,imageId: uuid.v1()});
                    }
                };
            })(f);
            reader.readAsDataURL(f);
        }
    }

    upLoadFile(target){
        if(window.FormData){
            const {lang} = this.props;
            const formData = new FormData();
            formData.append('upload', target.files[0]);
            var xhr = new XMLHttpRequest();
            xhr.open('POST', '/');
            xhr.onload = function () {
                if (xhr.status === 200) {
                    message.success(lang.uploadSuccess);
                }else {
                    message.error(lang.uploadFail);
                }
            };
            xhr.send(formData);
        }
    }
}

export default reduxUtility.connectComponent({
    component: AddDescriptionMessageBox,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});