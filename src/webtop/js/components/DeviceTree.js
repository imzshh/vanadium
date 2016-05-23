/**
 * Created by benyue.liu on 2016/5/22.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,message,Tree,Modal} from 'antd';
import {listDevices,deleteDevice,addDevice} from '../apis/devicesApi';

const confirm = Modal.confirm;

class DeviceTree extends Component {

    constructor(props){
        super(props);
        this.state = {

        }
    }

    render() {
        let {lang,devices} = this.props;
        console.log(devices);
        return (
            <Modal title={lang.pointRelevantDevice} visible={this.props.deviceVisible}
                   footer={[]} onCancel={this.handleCancel.bind(this)}>
                <div className="v-toolbar">
                    <Button type="primary" onClick={this.handleAddDeviceClick.bind(this)}>{lang.addDevice}</Button>
                    <Button onClick={this.handleDeleteDeviceClick.bind(this)}>{lang.deleteDevice}</Button>
                </div>
                <Tree defaultExpandAll onSelect={this.handleDeviceSelect.bind(this)}>

                </Tree>
            </Modal>
        )
    }

    handleAddDeviceClick(){
        addDevice().then(({response,body}) => {

        }).catch(err => {
            this.props.setError(err);
        });
    }

    handleDeleteDeviceClick(){

    }

    handleDeviceSelect(){

    }

    handleCancel(){
        this.props.onDisplay(false);
    }
}

export default reduxUtility.connectComponent({
    component: DeviceTree,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});