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
        const {partGroups,lang,visible,appState,nodeType} = this.props;
        const {groups,parts} = partGroups || {};
        const isAdmin = webtopUtility.isAdminUser(appState);
        const {selectedKey} = this.state;
        let nodes = [],node_type = nodeType || "part",partInGroup = [];
        groups && groups.forEach(group => {
            const subItems = group.subItems;
            let option = <TreeNode key={'group_'+ group.id} title={group.name}/>;
            const partOption = [];
            subItems && subItems.forEach(item => {
                partInGroup.push(item.id);
                const {name,permission} = webtopUtility.getPartPermissionsByPartId(partGroups,item.id);
                if(isAdmin || permission){
                    partOption.push(<TreeNode key={'part_'+ item.id} title={name}/>);
                }
            });
            if(partOption.length){
                option = <TreeNode key={'group_'+ group.id} title={group.name}>{partOption}</TreeNode>;
            }
            nodes.push(option);
        });
        const partOutGroup = [];
        parts && parts.forEach(part => {
            const permissions = part.permissions;
            if(isAdmin || (permissions && permissions.length)){
                if(partInGroup.indexOf(part.id) == -1){
                    partOutGroup.push(<TreeNode key={'part_'+ part.id} title={part.name}/>);
                }
            }
        });
        if(partOutGroup.length){
            nodes.push(<TreeNode key='no-group' title={lang.noGroup}>{partOutGroup}</TreeNode>);
        }
        const treeStyle = {
            height: 400,
            width: "100%",
            overflow: "auto"
        };

        return (
            <Modal title={lang.selectPartOrRegion} visible={visible} onCancel={this.handleCancelModal.bind(this)} onOk={this.handleSureSelectedPart.bind(this)}>
                <div style={treeStyle}>
                    {
                        nodes && nodes.length ?
                            <Tree defaultExpandAll onSelect={this.handleSelectedTreeNode.bind(this)} selectedKeys={[selectedKey]}>
                                {nodes}
                            </Tree> : ''
                    }
                </div>
            </Modal>
        )
    }

    componentWillMount(){
        const {current,partGroups,listPartsRequest} = this.props;
        if(!partGroups){
            listPartsRequest();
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
        'partGroups',
        'appState'
    ],
    actionProps: [
        'setError',
        'listPartsRequest'
    ]
});