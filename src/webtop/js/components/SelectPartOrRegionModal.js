/**
 * Created by benyue.liu on 2016/9/5.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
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
        const {groups,shopId,lang,visible} = this.props;
        const {selectedKey} = this.state;
        let nodes = [];
        const loop = (groups) => {
            if (!groups || !groups.count()) {
                return null;
            }
            groups.map(group => {
                const subGroups = group.get('subGroups');
                let type = group.get('type');
                if(type == 'shop' && group.get('id') == shopId){
                    nodes = this.getShopsChildrens(subGroups);
                }
                loop(subGroups);
            });
        };

        loop(groups);
        if(!nodes.length){
            return null;
        }
        return (
            <Modal title={lang.selectPartOrRegion} visible={visible} onCancel={this.handleCancelModal.bind(this)} onOk={this.handleSureSelectedPart.bind(this)}>
                <Tree defaultExpandAll onSelect={this.handleSelectedTreeNode.bind(this)} selectedKeys={[selectedKey]}>
                    {nodes}
                </Tree>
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

    getShopsChildrens(array){
        if(!array){
            return [];
        }
        let list = [];
        array.forEach(item => {
            const subGroups = item.get('subGroups');
            let type = item.get('type');
            if(type == 'line'){
                return;
            }
            let key = type + '_' + item.get('id');
            let option = <TreeNode key={key} title={item.get('code')}></TreeNode>;
            if(subGroups){
                option = <TreeNode key={key} title={item.get('code')}>{this.getShopsChildrens(subGroups)}</TreeNode>;
            }
            list.push(option);
        });
        return list;
    }

    handleSelectedTreeNode(key){
        this.setState({
            selectedKey: key[0]
        });
    }

    handleSureSelectedPart(){
        const {onSelected,onShowModal,groups} = this.props;
        const {selectedKey} = this.state;
        if(onSelected){
            onSelected({key:selectedKey,groups:groups});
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
        'groups'
    ],
    actionProps: [
        'setError',
        'listGroupsRequest'
    ]
});