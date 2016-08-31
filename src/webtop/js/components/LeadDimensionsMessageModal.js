/**
 * Created by benyue.liu on 2016/8/30.
 */
import React, {Component, PropTypes} from 'react';
import ReactDOM from 'react-dom';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,message,Input,Modal,Table} from 'antd';

import MonitoringManagementTable from '../components/MonitoringManagementTable';

class LeadDimensionsMessage extends Component {

    constructor(props){
        super(props);
        this.state = {
            dimensions: []
        };
    }

    render(){
        const {lang,visible} = this.props;
        const {dimensions} = this.state;
        return (
            <Modal title={lang.leadMonitoringMessage} visible={visible} onOk={this.handleLeadDimensionsMessageOk.bind(this)}
                    onCancel={this.handleLeadDimensionsMessageCancel.bind(this)}>
                <ul className="v-select-lead-file">
                    <li>1.{lang.chooseLeadFile}</li>
                    <li>
                        <form method="get" target="dimensionsImportTarget" onSubmit={this.handleSelectDimensionsFileChange.bind(this)} action="localhost:8000/api?callback=parent.__callback123">
                            <input type="file" style={{display: 'inline-block'}}/>
                            <input type="submit" value={lang.uploadFile} style={{display: 'inline-block'}}/>
                        </form>
                        <iframe name="dimensionsImportTarget"></iframe>
                    </li>
                </ul>
                <div>2.{lang.leadMessagePreview}</div>
                <div className="v-lead-dimension-list">
                    <MonitoringManagementTable dimensions={dimensions} lang={lang}/>
                </div>
            </Modal>
        )
    }

    componentDidMount(){
        this.addScriptTag('');
    }

    addScriptTag(src){
        var script = document.createElement('script');
        script.setAttribute("type","text/javascript");
        script.src = src;
        document.body.appendChild(script);
    }

    handleSelectDimensionsFileChange(data){
        console.log(7878,data);
        window.__callback123 = () => {
            this.xxx
        }
    }

    getDimensionsData(data){
        console.log(55566,data);
        if(typeof data === 'string'){
            data = JSON.parse(data);
            this.setState({
                dimensions: data
            });
        }
    }

    handleLeadDimensionsMessageOk(){
        const {onShowModal} = this.props;
        if(onShowModal){
            onShowModal(false);
        }
    }

    handleLeadDimensionsMessageCancel(){
        const {onShowModal} = this.props;
        if(onShowModal){
            onShowModal(false);
        }
    }
}

export default reduxUtility.connectComponent({
    component: LeadDimensionsMessage,
    stateProps: [
        'appState',
        'lang',
        'regions',
        'dimensions',
        'models'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest'
    ]
});