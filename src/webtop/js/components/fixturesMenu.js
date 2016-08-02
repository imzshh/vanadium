/**
 * Created by idas on 2016/8/1.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Menu} from 'antd';
const MenuItem = Menu.Item;

class FixturesMenu extends Component {
    
    constructor(props){
        super(props);
        this.fixtureIdNodes = null;
    }
    
    render(){
        const {fixtures,urlParams} = this.props;
        const {stationId,fixtureId} = urlParams;
        let selectedKey = '';
        if(fixtureId && !isNaN(parseInt(fixtureId))){
            selectedKey = 'fixture_' + fixtureId;
        }
        let fixturesList = [];
        const loop = (fixtures) => {
            if (!fixtures || !fixtures.count()) {
                return null;
            }
            fixtures.map(group => {
                const subGroups = group.get('subGroups');
                let type = group.get('type');
                if(type == 'productStation' && group.get('id') == stationId){
                    fixturesList = this.getFixturesList(subGroups);
                }
                loop(subGroups);
            });
        };
        loop(fixtures);
        const loopMenu = data => data.map((item) => {
            return <MenuItem key={item.value}>{item.label}</MenuItem>;
        });
        return (
            <Menu selectedKeys={[selectedKey]} onClick={this.handleSelectFixtureId.bind(this)}>
                {loopMenu(fixturesList)}
            </Menu>
        )
    }

    componentWillMount() {
        const {fixtures, listFixturesRequest} = this.props;
        if (!fixtures || !fixtures.count()) {
            listFixturesRequest();
        }
    }

    componentWillUpdate(nextProps){
        const {fixtureId} = nextProps.urlParams;
        if(fixtureId != this.props.urlParams.fixtureId){
            this.fixtureIdNodes = null;
        }
    }

    componentDidUpdate(nextProps){
        const {fixtureId} = nextProps.urlParams;
        if(!fixtureId || isNaN(parseInt(fixtureId))){
            if(this.fixtureIdNodes){
                this.handleFixtureIdChangePush(this.fixtureIdNodes);
            }
        }
    }

    handleFixtureIdChangePush(nextFixtureId){
        const {urlParams,routes,context} = this.props;
        const {stationId,shopId,fixtureId} = urlParams;
        if(fixtureId == nextFixtureId){
            return;
        }
        if(shopId && !isNaN(parseInt(shopId))){
            let url = `/shops/${shopId}`;
            if(stationId && !isNaN(parseInt(stationId))){
                url = url +  `/stations/${stationId}/fixtures/${nextFixtureId}`;
            }
            if(routes){
                if(routes.length == 2){
                    if(stationId && isNaN(parseInt(stationId))){
                        url = url + `/${stationId}`;
                    }else{
                        url = url + `/fixtureChart`;
                    }
                }else if(routes.length == 3){
                    url = url + `/${routes[2].path}`;
                }else if(routes.length == 4){
                    url = url + `/${routes[2].path}/${routes[3].path}`;
                }
            }else{
                if(stationId && isNaN(parseInt(stationId))){
                    url = url + `/${stationId}`;
                }else{
                    url = url + `/fixtureChart`;
                }
            }
            context.router.push(url);
        }
    }

    handleSelectFixtureId(e){
        console.log('e',e);
    }

    getFixturesList(array){
        if(!array){
            return [];
        }
        let list = [];
        array.forEach(item => {
            let type = item.get('type');
            if(type == 'fixture' && !this.fixtureIdNodes){
                this.fixtureIdNodes = item.get('id');
            }
            let obj = {
                label: item.get('code'),
                value: type + '_' + item.get('id')
            };
            list.push(obj);
        });
        return list;
    }
}

export default reduxUtility.connectComponent({
    component: FixturesMenu,
    stateProps: [
        'fixtures',
        'lang'
    ],
    actionProps: [
        'listFixturesRequest'
    ]
});