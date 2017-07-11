/**
 * Created by benyue.liu on 2017/7/10.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Modal, Button, Radio} from 'antd';

class ArchivedReportListModal extends Component {

    constructor(props){
        super(props);
        this.state = {

        }
    }

    render(){
        const {lang,visible} = this.props;

        return (
            <Modal visible={visible} title={lang.archivedReport} footer={false}
                   onCancel={this.handleCancelArchivedReportListModal.bind(this)}>
                <div style={{height: 300}}>

                </div>
            </Modal>
        )
    }

    handleCancelArchivedReportListModal(){
        const {onCancel} = this.props;
        onCancel && onCancel();
    }
}

export default reduxUtility.connectComponent({
    component: ArchivedReportListModal,
    stateProps: [
        'lang',
        'appState',
        'parts',
        'reportTemplates'
    ],
    actionProps: [
        'setError',
        'listReportTemplatesRequest'
    ]
})