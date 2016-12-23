/**
 * Created by benyue.liu on 2016/9/5.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import {Modal,Tree} from 'antd';
const TreeNode = Tree.TreeNode;

class SelectPartOrRegionModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            selectedKey: ''
        }
    }

    render(){
        const {groups,lang,visible,appState,nodeType} = this.props;
        const isAdmin = webtopUtility.isAdminUser(appState);
        const {selectedKey} = this.state;
        let nodes = [],node_type = nodeType || "part";
        const loop = (groups) => {
            if (!groups || !groups.count()) {
                return null;
            }
            groups.map(group => {
                const subGroups = group.get('subGroups');
                const type = group.get('type');
                if(type == node_type){
                    const permissions = group.get('permissions');
                    if(isAdmin || (permissions && permissions.count())){
                        let key = type + '_' + group.get('id');
                        nodes.push(<TreeNode key={key} title={group.get('code')}/>);
                    }
                }
                loop(subGroups);
            });
        };
        loop(groups);
        const treeStyle = {
            height: 400,
            width: "100%",
            overflow: "auto"
        };
        return (
            <Modal title={lang.selectPartOrRegion} visible={visible} onCancel={this.handleCancelModal.bind(this)} onOk={this.handleSureSelectedPart.bind(this)}>
                <div style={treeStyle}>
                    <Tree defaultExpandAll onSelect={this.handleSelectedTreeNode.bind(this)} selectedKeys={[selectedKey]}>
                        {nodes}
                    </Tree>
                </div>
            </Modal>
        )
    }

    componentWillMount(){
        const {groups, listGroupsRequest,current} = this.props;
        if (!groups.count()) {
            listGroupsRequest();
        }
        if(current){
            this.setState({
                selectedKey: current
            });
        }
    }

    componentWillReceiveProps(nextProps){
        const {current} = nextProps;
        if(current && current != this.props.current){
            this.setState({
                selectedKey: current
            });
        }
    }

    handleSelectedTreeNode(key){
        this.setState({
            selectedKey: key[0]
        });
    }

    handleSureSelectedPart(){
        const {onSelected,onShowModal} = this.props;
        const {selectedKey} = this.state;
        if(onSelected){
            onSelected(selectedKey);
        }
        if(onShowModal){
            onShowModal(false);
        }
    }

    handleCancelModal(){
        const {onShowModal} = this.props;
        if(onShowModal){
            onShowModal(false);
        }
    }
}

export default reduxUtility.connectComponent({
    component: SelectPartOrRegionModal,
    stateProps: [
        'lang',
        'groups',
        'appState'
    ],
    actionProps: [
        'setError',
        'listGroupsRequest'
    ]
});