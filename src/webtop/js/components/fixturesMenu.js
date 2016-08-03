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
        const {fixtures,urlParams,lang} = this.props;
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
        let fixtureMenuHtml = <div className="v-no-data-prompt">{lang.noData}</div>;
        if(fixturesList && fixturesList.length != 0){
            fixtureMenuHtml = <Menu selectedKeys={[selectedKey]} onClick={this.handleSelectFixtureId.bind(this)}>
                {loopMenu(fixturesList)}
            </Menu>
        }
        return (
            <div>
                {fixtureMenuHtml}
            </div>
        )
    }

    componentWillMount() {
        const {fixtures, listFixturesRequest} = this.props;
        if (!fixtures || !fixtures.count()) {
            listFixturesRequest();
        }
    }

    componentWillUpdate(nextProps){
        const {stationId} = nextProps.urlParams;
        if(stationId != this.props.urlParams.stationId){
            this.fixtureIdNodes = null;
        }
    }

    componentDidUpdate(nextProps){
        const {stationId,fixtureId} = nextProps.urlParams;
        let isPush = stationId != this.props.urlParams.stationId ||
            (!fixtureId || isNaN(parseInt(fixtureId)));
        if(isPush){
            if(this.fixtureIdNodes){
                this.handleFixtureIdChangePush(this.fixtureIdNodes);
            }
        }
    }

    handleFixtureIdChangePush(nextFixtureId){
        const {urlParams,routes,context} = this.props;
        const {stationId,shopId,fixtureId} = urlParams;
        let url = `/shops/${shopId}/stations/${stationId}/fixtures`;
        if(nextFixtureId && !isNaN(parseInt(nextFixtureId))){
            url = url +  `/${nextFixtureId}`;
        }
        if(routes){
            if(routes.length == 3){
                if(fixtureId && isNaN(parseInt(fixtureId))){
                    url = url + `/${fixtureId}`;
                }else{
                    url = url + `/calibrations`;
                }
            }else if(routes.length == 4){
                url = url + `/${routes[3].path}`;
            }else{
                url = url + `/calibrations`;
            }
        }else{
            url = url + `/calibrations`;
        }
        context.router.push(url);
    }

    handleSelectFixtureId(e){
        const {urlParams,routes,context} = this.props;
        const {stationId,shopId,fixtureId} = urlParams;
        let key = (e.key).split('_');
        if(fixtureId != key[1]){
            let url = `/shops/${shopId}/stations/${stationId}/fixtures/${key[1]}`;
            if(routes){
                if(routes.length == 3){
                    if(fixtureId && isNaN(parseInt(fixtureId))){
                        url = url + `/${fixtureId}`;
                    }else{
                        url = url + `/calibrations`;
                    }
                }else if(routes.length == 4){
                    url = url + `/${routes[3].path}`;
                }else{
                    url = url + `/calibrations`;
                }
            }else{
                url = url + `/calibrations`;
            }
            context.router.push(url);
        }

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