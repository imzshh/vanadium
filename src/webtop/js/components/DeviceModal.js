/**
 * Created by benyue.liu on 2016/5/22.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,message,Tree,Modal,Menu} from 'antd';
import {deleteDevice,addDevice} from '../apis/devicesApi';

const confirm = Modal.confirm;
const TreeNode = Tree.TreeNode;
const MenuItem = Menu.Item;

class DeviceModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            visible: false,
            current: '',
            deviceIdArray: []
        };
    }

    render() {
        let {lang,groups,appState,devices} = this.props;
        let {visible,current} = this.state;

        if (!appState.appLoaded) {
            return <div>{lang.loading}</div>;
        }
        const loopMenu = data => data.map((menu) => {
            return <MenuItem key={menu.id}>{menu.code}</MenuItem>;
        });
        let expandedKeys = this.state && this.state.expandedKeys;

        var keys = [];
        const loop = groups => {
            if (!groups || !groups.count()) {
                return null;
            }
            let nodes = [];
            groups.forEach(group => {
                if(group.get('type') == "station"){
                    return;
                }
                const subGroups = group.get('subGroups');
                const key = group.get('type') + '-' + group.get('id');
                nodes.push(<TreeNode title={group.get('code')} key={key}>{loop(subGroups)}</TreeNode>);
                keys.push(key);
            });
            return nodes;
        };
        const treeNodes = loop(groups);

        if (!expandedKeys) {
            expandedKeys = keys;
        }

        return (
            <Modal title={lang.pointRelevantDevice} visible={this.props.deviceVisible}
                   footer={[]} onCancel={this.handleCancel.bind(this)}>
                <div className="v-toolbar v-btn-list-padding v-div-border-bottom">
                    <Button type="primary" onClick={this.handleAddDeviceClick.bind(this)}>{lang.addDevice}</Button>
                    <Button onClick={this.handleDeleteDeviceClick.bind(this)}>{lang.deleteDevice}</Button>
                    <Modal title={lang.selectDevice} visible={visible} onCancel={this.handleSelectDeviceCancel.bind(this)} onOk={this.handleSelectDeviceOk.bind(this)}>
                        <Tree autoExpandParent={false} multiple expandedKeys={expandedKeys} onExpand={this.handleDeviceTreeExpand.bind(this)} onSelect={this.handleDeviceTreeSelect.bind(this)}>
                            {treeNodes}
                        </Tree>
                    </Modal>
                </div>
                <Menu selectedKeys={[current]} onClick={this.handleDeviceSelect.bind(this)}>
                    {loopMenu(devices)}
                </Menu>
            </Modal>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleDeviceTreeExpand(expandedKeys, {expanded, node}) {
        this.setState({expandedKeys});
    }

    handleDeviceTreeSelect(selectedKeys) {
        let deviceIdArray = [];
        selectedKeys.forEach(item => {
            let keys = item.split('-');
            if(keys[0] == "device"){
                let deviceId = parseInt(keys[1],10);
                deviceIdArray.push(deviceId);
            }
        });
        this.setState({
            deviceIdArray: deviceIdArray
        });
    }

    handleAddDeviceClick(){
        const {groups, listGroupsRequest} = this.props;
        if (!groups.count()) {
            listGroupsRequest();
        }
        this.setState({
            visible: true
        });
    }

    handleDeleteDeviceClick(){
        let {lang,feature} = this.props;
        let {current} = this.state;
        let options = {
            pointId: feature.key,
            deviceId: current
        };
        confirm({
            title: lang.confirmDeleteDevice,
            onOk: () => {
                deleteDevice(options).then(({response,body}) => {
                    if(this.isMountedFlag){
                        message.success(lang.deletedSuccessfully);
                        this.setState({
                            current: ''
                        });
                    }
                }).then(() => {
                    this.props.onListDevices();
                }).catch(err => {
                    this.props.setError(err);
                });
            },
            onCancel() {}
        });

    }

    handleDeviceSelect(selectedKeys){
        this.setState({
            current: selectedKeys.key
        });
    }

    handleSelectDeviceCancel(){
        this.setState({
            visible: false
        });
    }

    handleSelectDeviceOk(){
        let {lang,feature} = this.props;
        let {deviceIdArray} = this.state;
        let options = {
            pointId: feature.key,
            deviceIds: deviceIdArray
        };
        addDevice(options).then(({response,body}) => {
            message.success(lang.addSuccessfully);
            if(this.isMountedFlag){
                this.setState({
                    current: '',
                    visible: false
                });
            }
        }).then(() => {
            this.props.onListDevices();
        }).catch(err => {
            this.props.setError(err);
        });
    }

    handleCancel(){
        const {onShowModal} = this.props;
        if(onShowModal){
            onShowModal(false);
        }
    }
}

export default reduxUtility.connectComponent({
    component: DeviceModal,
    stateProps: [
        'appState',
        'groups',
        'lang'
    ],
    actionProps: [
        'setError',
        'listGroupsRequest'
    ]
});